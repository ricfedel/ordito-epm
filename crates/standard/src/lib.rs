//! Gli standard di rendicontazione di EPM (R10, `PIANO.md` §9): il raccordo fra i requisiti di uno standard ESG e i
//! dati del prodotto, per esercizio.
//!
//! - **Il catalogo** viene dal pacchetto (`standard.json`, allineato a ogni avvio): gli standard, ciascuno coi suoi
//!   **requisiti** (codice, titolo, sezione, tipo quantitativo o qualitativo, unità, obbligatorio). Un catalogo nuovo non
//!   toglie un requisito che ha risposte e non ne cambia il tipo (409).
//! - **La risposta** a un requisito, una per esercizio: un requisito quantitativo si risponde con un **indicatore** del
//!   piano dell'esercizio (vale il consuntivo dell'ultimo periodo validato) o con l'**inventario delle emissioni**
//!   (totale o uno scope, provvisorio finché l'inventario è aperto); uno qualitativo con un **testo**; ogni requisito si
//!   può **omettere** col motivo.
//! - **L'approvazione**: chi ha `promuovere` su `_standard` approva una risposta; una risposta riscritta torna da
//!   rivedere.
//! - **Il prospetto** di uno standard in un esercizio: ogni requisito con la risposta, il valore e la **copertura**
//!   (coperto, omesso, senza valore, mancante se è obbligatorio, non richiesto se no), i conti e la percentuale dei
//!   requisiti obbligatori coperti o omessi.
//! - **Chi**: la risorsa `_standard` (leggere il prospetto, modificare le risposte, promuovere per approvarle); chi
//!   scrive passa dal calendario (le fasi che aprono `_standard`) e dal profilo dell'esercizio.
//! - **La storia**: ogni scrittura è un `Lavoro`; ogni risposta è la risorsa `standard_risposta`.

use std::collections::{BTreeMap, HashMap, HashSet};

use axum::Json;
use axum::extract::{Path, Query, State};
use chrono::{DateTime, Utc};
use ordito_base::Chi;
use ordito_base::contesto::Futuro;
use ordito_base::errore::{Corpo, Errore, Esito};
use ordito_base::permessi::Azione;
use ordito_dati::Stato;
use ordito_dati::flussi::Transizione;
use ordito_dati::modello::{Collezione, Modello};
use ordito_dati::regole::Regole;
use ordito_dati::storia::{Lavoro, Motivo};
use ordito_dati::traduzioni::LinguaChiesta;
use ordito_emissioni::StatoDellInventario;
use ordito_ente::{Calendario, Persone};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value, json};
use sqlx::migrate::Migrator;
use sqlx::{PgConnection, Postgres, Transaction};
use utoipa::{IntoParams, ToSchema};
use utoipa_axum::router::OpenApiRouter;
use utoipa_axum::routes;
use uuid::Uuid;

/// La risorsa dei ruoli e del calendario.
pub const RISORSA: &str = "_standard";
pub const ETICHETTA: &str = "Standard di rendicontazione";

pub fn migrazioni(schema: &'static str) -> Migrator {
    ordito_base::avvio::migrazioni_del_prodotto(sqlx::migrate!("./migrations"), schema, "standard")
}

pub fn rotte() -> OpenApiRouter<Stato> {
    OpenApiRouter::new()
        .routes(routes!(leggi_catalogo, scrivi_catalogo))
        .routes(routes!(prospetto))
        .routes(routes!(rispondi))
        .routes(routes!(elimina))
        .routes(routes!(approva))
}

// ---------------------------------------------------------------------------------------------------------------
// Il contratto
// ---------------------------------------------------------------------------------------------------------------

/// Il catalogo degli standard.
#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CatalogoDegliStandard {
    pub standard: Vec<StandardDiRendicontazione>,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct StandardDiRendicontazione {
    pub codice: String,
    pub etichetta: String,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub traduzioni: BTreeMap<String, String>,
    pub requisiti: Vec<RequisitoDelloStandard>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum TipoDiRequisito {
    Quantitativo,
    Qualitativo,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RequisitoDelloStandard {
    pub codice: String,
    pub titolo: String,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub traduzioni: BTreeMap<String, String>,
    /// La sezione dello standard, per raggruppare.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub sezione: Option<String>,
    pub tipo: TipoDiRequisito,
    /// Per un quantitativo, l'unità che lo standard chiede.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub unita: Option<String>,
    #[serde(default)]
    pub obbligatorio: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum FonteDellaRisposta {
    Indicatore,
    Emissioni,
    Testo,
    Omesso,
}

impl FonteDellaRisposta {
    fn nome(self) -> &'static str {
        match self {
            Self::Indicatore => "indicatore",
            Self::Emissioni => "emissioni",
            Self::Testo => "testo",
            Self::Omesso => "omesso",
        }
    }
    fn da(s: &str) -> Self {
        match s {
            "indicatore" => Self::Indicatore,
            "emissioni" => Self::Emissioni,
            "testo" => Self::Testo,
            _ => Self::Omesso,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum MisuraDelleEmissioni {
    Totale,
    Scope1,
    Scope2,
    Scope3,
}

impl MisuraDelleEmissioni {
    fn nome(self) -> &'static str {
        match self {
            Self::Totale => "totale",
            Self::Scope1 => "scope1",
            Self::Scope2 => "scope2",
            Self::Scope3 => "scope3",
        }
    }
    fn da(s: &str) -> Option<Self> {
        match s {
            "totale" => Some(Self::Totale),
            "scope1" => Some(Self::Scope1),
            "scope2" => Some(Self::Scope2),
            "scope3" => Some(Self::Scope3),
            _ => None,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum StatoDellaRisposta {
    DaRivedere,
    Approvata,
}

/// Come è coperto un requisito.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum Copertura {
    /// Ha una risposta col valore o col testo.
    Coperto,
    /// Omesso col motivo.
    Omesso,
    /// Ha una fonte che non ha ancora un valore.
    SenzaValore,
    /// Obbligatorio e senza risposta.
    Mancante,
    /// Facoltativo e senza risposta.
    NonRichiesto,
}

/// L'indicatore di una risposta, come lo si mostra.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct IndicatoreCollegato {
    pub id: Uuid,
    pub codice: String,
    pub nome: String,
    pub unita: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RispostaAlRequisito {
    pub id: Uuid,
    pub fonte: FonteDellaRisposta,
    pub indicatore: Option<IndicatoreCollegato>,
    pub misura: Option<MisuraDelleEmissioni>,
    /// Il testo, o il motivo dell'omissione.
    pub testo: Option<String>,
    /// Il valore dalla fonte, se c'è.
    pub valore: Option<f64>,
    pub unita: Option<String>,
    /// Il valore può cambiare: l'inventario delle emissioni è ancora aperto.
    pub provvisorio: bool,
    pub stato: StatoDellaRisposta,
    pub approvata_da: Option<String>,
    #[serde(serialize_with = "ordito_base::tempo::istante_opzionale")]
    #[schema(value_type = Option<String>)]
    pub approvata_il: Option<DateTime<Utc>>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RigaDelProspetto {
    pub requisito: String,
    pub titolo: String,
    pub sezione: Option<String>,
    pub tipo: TipoDiRequisito,
    pub unita: Option<String>,
    pub obbligatorio: bool,
    pub copertura: Copertura,
    pub risposta: Option<RispostaAlRequisito>,
}

#[derive(Debug, Default, PartialEq, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ContiDelProspetto {
    pub requisiti: i64,
    pub obbligatori: i64,
    pub coperti: i64,
    pub omessi: i64,
    pub senza_valore: i64,
    pub mancanti: i64,
    pub approvati: i64,
    /// I requisiti obbligatori coperti od omessi, in percentuale.
    pub copertura: f64,
}

#[derive(Debug, Default, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AzioniSulProspetto {
    pub rispondere: bool,
    pub approvare: bool,
}

/// Il prospetto di copertura di uno standard in un esercizio.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ProspettoDelloStandard {
    pub standard: String,
    pub etichetta: String,
    pub esercizio: Uuid,
    pub righe: Vec<RigaDelProspetto>,
    pub conti: ContiDelProspetto,
    pub puoi: AzioniSulProspetto,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct NuovaRisposta {
    pub esercizio: Uuid,
    pub standard: String,
    pub requisito: String,
    pub fonte: FonteDellaRisposta,
    /// Con la fonte `indicatore`.
    pub indicatore: Option<Uuid>,
    /// Con la fonte `emissioni`.
    pub misura: Option<MisuraDelleEmissioni>,
    /// Con `testo`, il testo; con `omesso`, il motivo.
    pub testo: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
#[serde(deny_unknown_fields)]
pub struct FiltroProspetto {
    pub esercizio: Uuid,
    /// Una delle lingue del modello dei dati, per i titoli dei requisiti.
    pub lingua: Option<String>,
}

// ---------------------------------------------------------------------------------------------------------------
// Il catalogo
// ---------------------------------------------------------------------------------------------------------------

fn codice_valido(s: &str) -> bool {
    !s.is_empty() && s.len() <= 60 && s.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
}

fn esigi_traduzioni(campo: &str, t: &BTreeMap<String, String>) -> Esito<()> {
    for (l, x) in t {
        if !ordito_dati::traduzioni::lingua_valida(l) || x.trim().is_empty() {
            return Err(Errore::campo(campo, format!("La traduzione «{l}» non va")));
        }
    }
    Ok(())
}

/// I difetti di un catalogo.
pub fn esigi_catalogo(c: &CatalogoDegliStandard) -> Esito<()> {
    let mut standard = HashSet::new();
    for (i, s) in c.standard.iter().enumerate() {
        let campo = |n: &str| format!("standard[{i}].{n}");
        if !codice_valido(&s.codice) || !standard.insert(&s.codice) {
            return Err(Errore::campo(&campo("codice"), "Il codice è fatto di lettere, cifre, punti e trattini, e non si ripete"));
        }
        if s.etichetta.trim().is_empty() {
            return Err(Errore::campo(&campo("etichetta"), "Manca l'etichetta"));
        }
        esigi_traduzioni(&campo("traduzioni"), &s.traduzioni)?;
        if s.requisiti.is_empty() {
            return Err(Errore::campo(&campo("requisiti"), "Lo standard ha almeno un requisito"));
        }
        let mut requisiti = HashSet::new();
        for (j, r) in s.requisiti.iter().enumerate() {
            let campo = |n: &str| format!("standard[{i}].requisiti[{j}].{n}");
            if !codice_valido(&r.codice) || !requisiti.insert(&r.codice) {
                return Err(Errore::campo(&campo("codice"), "Il codice è fatto di lettere, cifre, punti e trattini, e non si ripete"));
            }
            if r.titolo.trim().is_empty() {
                return Err(Errore::campo(&campo("titolo"), "Manca il titolo"));
            }
            esigi_traduzioni(&campo("traduzioni"), &r.traduzioni)?;
            if r.tipo == TipoDiRequisito::Qualitativo && r.unita.is_some() {
                return Err(Errore::campo(&campo("unita"), "Un requisito qualitativo non ha unità"));
            }
        }
    }
    Ok(())
}

impl CatalogoDegliStandard {
    fn standard(&self, codice: &str) -> Option<&StandardDiRendicontazione> {
        self.standard.iter().find(|s| s.codice == codice)
    }

    /// Le etichette e i titoli nella lingua `lingua`, dove il catalogo li traduce.
    pub fn nella_lingua(mut self, lingua: Option<&str>) -> Self {
        if let Some(l) = lingua {
            for s in &mut self.standard {
                if let Some(x) = s.traduzioni.get(l) {
                    s.etichetta = x.clone();
                }
                for r in &mut s.requisiti {
                    if let Some(x) = r.traduzioni.get(l) {
                        r.titolo = x.clone();
                    }
                }
            }
        }
        self
    }
}

impl StandardDiRendicontazione {
    fn requisito(&self, codice: &str) -> Option<&RequisitoDelloStandard> {
        self.requisiti.iter().find(|r| r.codice == codice)
    }
}

fn lingua_del_modello(modello: &Modello, chiesta: Option<&str>) -> Esito<Option<String>> {
    match chiesta.map(str::trim).filter(|l| !l.is_empty()) {
        None => Ok(None),
        Some(l) if modello.lingue.first().is_some_and(|p| p == l) => Ok(None),
        Some(l) if modello.lingue.iter().any(|x| x == l) => Ok(Some(l.to_owned())),
        Some(l) => Err(Errore::campo("lingua", format!("La lingua «{l}» non è fra quelle del modello"))),
    }
}

async fn catalogo(db: &mut PgConnection) -> Esito<CatalogoDegliStandard> {
    let d: Option<Value> = sqlx::query_scalar("select definizione from standard_catalogo where chiave = '*'").fetch_optional(&mut *db).await?;
    let d = d.ok_or_else(|| Errore::regola("standard.catalogo", "Manca il catalogo degli standard: lo dà il pacchetto (standard.json)"))?;
    serde_json::from_value(d).map_err(|e| Errore::Interno(e.into()))
}

/// Il catalogo degli standard; con `lingua`, le etichette e i titoli in quella lingua.
#[utoipa::path(get, path = "/api/standard/catalogo", tag = "standard", operation_id = "standardCatalogo", params(LinguaChiesta),
    responses((status = 200, body = CatalogoDegliStandard), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn leggi_catalogo(State(stato): State<Stato>, _chi: Chi, Query(l): Query<LinguaChiesta>) -> Esito<Json<CatalogoDegliStandard>> {
    let lingua = lingua_del_modello(&*stato.modello().await?, l.lingua.as_deref())?;
    let mut db = stato.db.acquire().await?;
    Ok(Json(catalogo(&mut db).await?.nella_lingua(lingua.as_deref())))
}

/// Scrive il catalogo (gli amministratori).
#[utoipa::path(put, path = "/api/standard/catalogo", tag = "standard", operation_id = "standardCatalogoScrivi", request_body = CatalogoDegliStandard,
    responses((status = 200, body = CatalogoDegliStandard), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail)))]
async fn scrivi_catalogo(State(stato): State<Stato>, chi: Chi, Corpo(c): Corpo<CatalogoDegliStandard>) -> Esito<Json<CatalogoDegliStandard>> {
    chi.esigi_amministratore()?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    scrivi_catalogo_in(&mut lavoro, &c).await?;
    lavoro.chiudi().await?;
    Ok(Json(c))
}

/// Scrive il catalogo nel lavoro, dopo i controlli; `false` se c'era già uguale. Lo usa anche il pacchetto. Non toglie
/// un requisito che ha risposte e non ne cambia il tipo.
pub async fn scrivi_catalogo_in(lavoro: &mut Lavoro<'_>, c: &CatalogoDegliStandard) -> Esito<bool> {
    esigi_catalogo(c)?;
    let definizione = serde_json::to_value(c).map_err(|e| Errore::Interno(e.into()))?;
    let prima: Option<Value> = sqlx::query_scalar("select definizione from standard_catalogo where chiave = '*' for update").fetch_optional(&mut **lavoro.tx()).await?;
    if prima.as_ref() == Some(&definizione) {
        return Ok(false);
    }
    let vecchio: Option<CatalogoDegliStandard> = prima.as_ref().and_then(|p| serde_json::from_value(p.clone()).ok());
    let usati: Vec<(String, String)> = sqlx::query_as("select distinct standard, requisito from standard_risposta").fetch_all(&mut **lavoro.tx()).await?;
    for (s, r) in usati {
        let nuovo = c.standard(&s).and_then(|x| x.requisito(&r));
        let Some(nuovo) = nuovo else {
            return Err(Errore::Conflitto(format!("Il requisito {r} di {s} ha risposte: non si toglie")));
        };
        let tipo_prima = vecchio.as_ref().and_then(|v| v.standard(&s)).and_then(|x| x.requisito(&r)).map(|x| x.tipo);
        if tipo_prima.is_some_and(|t| t != nuovo.tipo) {
            return Err(Errore::Conflitto(format!("Il requisito {r} di {s} ha risposte: non cambia tipo")));
        }
    }
    sqlx::query("insert into standard_catalogo (chiave, definizione) values ('*', $1) on conflict (chiave) do update set definizione = excluded.definizione")
        .bind(&definizione)
        .execute(&mut **lavoro.tx())
        .await?;
    lavoro.storia_risorsa("standard_catalogo", "*", prima.as_ref(), Some(&definizione)).await?;
    Ok(true)
}

/// Un requisito del catalogo con l'etichetta del suo standard, per chi lo mostra altrove (l'assistente).
pub async fn requisito_del_catalogo(db: &mut PgConnection, standard: &str, requisito: &str) -> Esito<(String, RequisitoDelloStandard)> {
    let c = catalogo(db).await?;
    let s = c.standard(standard).ok_or_else(|| Errore::campo("standard", format!("Lo standard {standard} non c'è")))?;
    let r = s.requisito(requisito).ok_or_else(|| Errore::campo("requisito", format!("Il requisito {requisito} non c'è in {standard}")))?;
    Ok((s.etichetta.clone(), r.clone()))
}

// ---------------------------------------------------------------------------------------------------------------
// La copertura
// ---------------------------------------------------------------------------------------------------------------

/// La copertura di un requisito, dalla risposta: la sua fonte e se ha un valore (o un testo).
pub fn copertura(obbligatorio: bool, risposta: Option<(FonteDellaRisposta, bool)>) -> Copertura {
    match risposta {
        None if obbligatorio => Copertura::Mancante,
        None => Copertura::NonRichiesto,
        Some((FonteDellaRisposta::Omesso, _)) => Copertura::Omesso,
        Some((_, true)) => Copertura::Coperto,
        Some((_, false)) => Copertura::SenzaValore,
    }
}

/// I conti del prospetto: (obbligatorio, copertura, approvata) per requisito.
pub fn conta(righe: &[(bool, Copertura, bool)]) -> ContiDelProspetto {
    let n = |f: &dyn Fn(&(bool, Copertura, bool)) -> bool| righe.iter().filter(|r| f(r)).count() as i64;
    let obbligatori = n(&|r| r.0);
    let fatti = n(&|r| r.0 && matches!(r.1, Copertura::Coperto | Copertura::Omesso));
    ContiDelProspetto {
        requisiti: righe.len() as i64,
        obbligatori,
        coperti: n(&|r| r.1 == Copertura::Coperto),
        omessi: n(&|r| r.1 == Copertura::Omesso),
        senza_valore: n(&|r| r.1 == Copertura::SenzaValore),
        mancanti: n(&|r| r.1 == Copertura::Mancante),
        approvati: n(&|r| r.2),
        copertura: if obbligatori == 0 { 100.0 } else { (fatti as f64 / obbligatori as f64 * 1000.0).round() / 10.0 },
    }
}

// ---------------------------------------------------------------------------------------------------------------
// Il prospetto
// ---------------------------------------------------------------------------------------------------------------

#[derive(sqlx::FromRow)]
struct RigaRisposta {
    id: Uuid,
    requisito: String,
    fonte: String,
    indicatore: Option<Uuid>,
    misura: Option<String>,
    testo: Option<String>,
    stato: String,
    approvata_da: Option<String>,
    approvata_il: Option<DateTime<Utc>>,
}

fn esigi_esercizio_trovato(c: Option<String>) -> Esito<()> {
    if c.as_deref() != Some("esercizi") {
        return Err(Errore::NonTrovato("L'esercizio non c'è".into()));
    }
    Ok(())
}

/// Il prospetto di copertura di uno standard in un esercizio.
#[utoipa::path(get, path = "/api/standard/{standard}/prospetto", tag = "standard", operation_id = "standardProspetto",
    params(("standard" = String, Path), FiltroProspetto),
    responses((status = 200, body = ProspettoDelloStandard), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn prospetto(State(stato): State<Stato>, chi: Chi, Path(standard): Path<String>, Query(f): Query<FiltroProspetto>) -> Esito<Json<ProspettoDelloStandard>> {
    leggi_prospetto(&stato, &chi, &standard, f.esercizio, f.lingua.as_deref()).await.map(Json)
}

async fn leggi_prospetto(stato: &Stato, chi: &Chi, codice: &str, esercizio: Uuid, lingua: Option<&str>) -> Esito<ProspettoDelloStandard> {
    chi.ruolo.esigi(Azione::Leggere, RISORSA, ETICHETTA)?;
    let lingua = lingua_del_modello(&*stato.modello().await?, lingua)?;
    let mut db = stato.db.acquire().await?;
    let c: Option<String> = sqlx::query_scalar("select collezione from elemento where id = $1").bind(esercizio).fetch_optional(&mut *db).await?;
    esigi_esercizio_trovato(c)?;
    let cat = catalogo(&mut db).await?.nella_lingua(lingua.as_deref());
    let s = cat.standard(codice).ok_or_else(|| Errore::NonTrovato(format!("Lo standard {codice} non c'è")))?;
    let risposte: Vec<RigaRisposta> = sqlx::query_as(
        "select r.id, r.requisito, r.fonte, r.indicatore, r.misura, r.testo, r.stato, u.nome_completo as approvata_da, r.approvata_il
           from standard_risposta r left join base.utente u on u.id = r.approvata_da
          where r.esercizio = $1 and r.standard = $2",
    )
    .bind(esercizio)
    .bind(codice)
    .fetch_all(&mut *db)
    .await?;
    // Gli indicatori collegati e il consuntivo dell'ultimo periodo validato.
    let ids: Vec<Uuid> = risposte.iter().filter_map(|r| r.indicatore).collect();
    type RigaIndicatore = (Uuid, String, String, String, Option<f64>);
    let indicatori: HashMap<Uuid, RigaIndicatore> = sqlx::query_as::<_, RigaIndicatore>(
        "select i.id, i.codice, i.nome, i.unita,
                (select v.consuntivo::float8 from valore v where v.indicatore = i.id and v.stato = 'validato' and v.consuntivo is not null
                  order by v.periodo desc limit 1)
           from indicatore i where i.id = any($1)",
    )
    .bind(&ids)
    .fetch_all(&mut *db)
    .await?
    .into_iter()
    .map(|r| (r.0, r))
    .collect();
    let emissioni = if risposte.iter().any(|r| r.fonte == "emissioni") { ordito_emissioni::totali_dell_esercizio(&mut db, esercizio).await? } else { None };
    let per_requisito: HashMap<String, RigaRisposta> = risposte.into_iter().map(|r| (r.requisito.clone(), r)).collect();
    let mut righe = Vec::new();
    let mut per_conti = Vec::new();
    for req in &s.requisiti {
        let risposta = per_requisito.get(&req.codice).map(|r| {
            let fonte = FonteDellaRisposta::da(&r.fonte);
            let misura = r.misura.as_deref().and_then(MisuraDelleEmissioni::da);
            let (indicatore, valore, unita, provvisorio) = match fonte {
                FonteDellaRisposta::Indicatore => {
                    let i = r.indicatore.and_then(|i| indicatori.get(&i));
                    (
                        i.map(|(id, codice, nome, unita, _)| IndicatoreCollegato { id: *id, codice: codice.clone(), nome: nome.clone(), unita: unita.clone() }),
                        i.and_then(|x| x.4),
                        i.map(|x| x.3.clone()).filter(|u| !u.is_empty()),
                        false,
                    )
                }
                FonteDellaRisposta::Emissioni => {
                    let valore = emissioni.as_ref().map(|(_, t)| match misura {
                        Some(MisuraDelleEmissioni::Scope1) => t.per_scope.get(&1).copied().unwrap_or(0.0),
                        Some(MisuraDelleEmissioni::Scope2) => t.per_scope.get(&2).copied().unwrap_or(0.0),
                        Some(MisuraDelleEmissioni::Scope3) => t.per_scope.get(&3).copied().unwrap_or(0.0),
                        _ => t.totale,
                    });
                    let provvisorio = emissioni.as_ref().is_none_or(|(s, _)| *s != StatoDellInventario::Chiuso);
                    (None, valore, Some("t CO2e".to_owned()), provvisorio)
                }
                _ => (None, None, None, false),
            };
            RispostaAlRequisito {
                id: r.id,
                fonte,
                indicatore,
                misura,
                testo: r.testo.clone(),
                valore,
                unita,
                provvisorio,
                stato: if r.stato == "approvata" { StatoDellaRisposta::Approvata } else { StatoDellaRisposta::DaRivedere },
                approvata_da: r.approvata_da.clone(),
                approvata_il: r.approvata_il,
            }
        });
        let ha_valore = risposta.as_ref().map(|r| (r.fonte, r.valore.is_some() || (r.fonte == FonteDellaRisposta::Testo && r.testo.is_some())));
        let cop = copertura(req.obbligatorio, ha_valore);
        per_conti.push((req.obbligatorio, cop, risposta.as_ref().is_some_and(|r| r.stato == StatoDellaRisposta::Approvata)));
        righe.push(RigaDelProspetto {
            requisito: req.codice.clone(),
            titolo: req.titolo.clone(),
            sezione: req.sezione.clone(),
            tipo: req.tipo,
            unita: req.unita.clone(),
            obbligatorio: req.obbligatorio,
            copertura: cop,
            risposta,
        });
    }
    Ok(ProspettoDelloStandard {
        standard: s.codice.clone(),
        etichetta: s.etichetta.clone(),
        esercizio,
        conti: conta(&per_conti),
        righe,
        puoi: AzioniSulProspetto { rispondere: chi.ruolo.puo(Azione::Modificare, RISORSA), approvare: chi.ruolo.puo(Azione::Promuovere, RISORSA) },
    })
}

// ---------------------------------------------------------------------------------------------------------------
// Le risposte
// ---------------------------------------------------------------------------------------------------------------

async fn esigi_quando_e_chi(tx: &mut Transaction<'static, Postgres>, chi: &Chi, esercizio: Uuid, azione: Azione) -> Esito<()> {
    chi.ruolo.esigi(azione, RISORSA, ETICHETTA)?;
    let c: Option<String> = sqlx::query_scalar("select collezione from elemento where id = $1").bind(esercizio).fetch_optional(&mut **tx).await?;
    esigi_esercizio_trovato(c)?;
    Calendario::default().esigi_risorsa(tx, RISORSA, ETICHETTA, esercizio).await?;
    Persone::esigi_su_risorsa(tx, chi, esercizio, RISORSA, ETICHETTA, azione).await
}

async fn foto(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<Option<Value>> {
    Ok(sqlx::query_scalar(
        "select jsonb_build_object('esercizio', esercizio, 'standard', standard, 'requisito', requisito, 'fonte', fonte, 'indicatore', indicatore,
                'misura', misura, 'testo', testo, 'stato', stato, 'approvataDa', approvata_da)
           from standard_risposta where id = $1",
    )
    .bind(id)
    .fetch_optional(&mut **tx)
    .await?)
}

fn testo(s: Option<&str>) -> Option<String> {
    s.map(str::trim).filter(|s| !s.is_empty()).map(str::to_owned)
}

/// Risponde a un requisito (o cambia la risposta, che torna da rivedere). Un quantitativo con un indicatore del piano
/// dell'esercizio o con l'inventario delle emissioni; un qualitativo con un testo; ogni requisito si omette col motivo.
#[utoipa::path(put, path = "/api/standard/risposte", tag = "standard", operation_id = "standardRispondi", request_body = NuovaRisposta,
    responses((status = 200, body = ProspettoDelloStandard), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn rispondi(State(stato): State<Stato>, chi: Chi, Corpo(n): Corpo<NuovaRisposta>) -> Esito<Json<ProspettoDelloStandard>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    esigi_quando_e_chi(lavoro.tx(), &chi, n.esercizio, Azione::Modificare).await?;
    let cat = catalogo(lavoro.tx()).await?;
    let s = cat.standard(&n.standard).ok_or_else(|| Errore::campo("standard", format!("Lo standard {} non c'è", n.standard)))?;
    let req = s.requisito(&n.requisito).ok_or_else(|| Errore::campo("requisito", format!("Il requisito {} non c'è in {}", n.requisito, s.codice)))?;
    let t = testo(n.testo.as_deref());
    let (indicatore, misura) = match (n.fonte, req.tipo) {
        (FonteDellaRisposta::Indicatore, TipoDiRequisito::Quantitativo) => {
            let i = n.indicatore.ok_or_else(|| Errore::campo("indicatore", "Manca l'indicatore"))?;
            let nodo: Option<Uuid> = sqlx::query_scalar("select nodo from indicatore where id = $1").bind(i).fetch_optional(&mut **lavoro.tx()).await?;
            let nodo = nodo.ok_or_else(|| Errore::campo("indicatore", "L'indicatore non c'è"))?;
            let nd = ordito_albero::nodo_di_esercizio(lavoro.tx(), nodo).await?.ok_or_else(|| Errore::NonTrovato("Il nodo dell'indicatore non c'è".into()))?;
            if nd.esercizio != n.esercizio {
                return Err(Errore::regola("standard.indicatore", "L'indicatore è di un altro esercizio"));
            }
            (Some(i), None)
        }
        (FonteDellaRisposta::Emissioni, TipoDiRequisito::Quantitativo) => (None, Some(n.misura.ok_or_else(|| Errore::campo("misura", "Manca che cosa delle emissioni"))?)),
        (FonteDellaRisposta::Testo, TipoDiRequisito::Qualitativo) => {
            if t.is_none() {
                return Err(Errore::campo("testo", "Manca il testo"));
            }
            (None, None)
        }
        (FonteDellaRisposta::Omesso, _) => {
            if t.is_none() {
                return Err(Errore::campo("testo", "Per omettere un requisito serve il motivo"));
            }
            (None, None)
        }
        (f, tipo) => {
            return Err(Errore::regola(
                "standard.fonte",
                format!("Un requisito {} non si risponde con «{}»", if tipo == TipoDiRequisito::Quantitativo { "quantitativo" } else { "qualitativo" }, f.nome()),
            ));
        }
    };
    let testo = matches!(n.fonte, FonteDellaRisposta::Testo | FonteDellaRisposta::Omesso).then_some(t).flatten();
    let gia: Option<Uuid> = sqlx::query_scalar("select id from standard_risposta where esercizio = $1 and standard = $2 and requisito = $3 for update")
        .bind(n.esercizio)
        .bind(&n.standard)
        .bind(&n.requisito)
        .fetch_optional(&mut **lavoro.tx())
        .await?;
    let id = gia.unwrap_or_else(Uuid::new_v4);
    let prima = match gia {
        Some(id) => foto(lavoro.tx(), id).await?,
        None => None,
    };
    sqlx::query(
        "insert into standard_risposta (id, esercizio, standard, requisito, fonte, indicatore, misura, testo) values ($1, $2, $3, $4, $5, $6, $7, $8)
         on conflict (id) do update set fonte = excluded.fonte, indicatore = excluded.indicatore, misura = excluded.misura, testo = excluded.testo,
                stato = 'da_rivedere', approvata_da = null, approvata_il = null",
    )
    .bind(id)
    .bind(n.esercizio)
    .bind(&n.standard)
    .bind(&n.requisito)
    .bind(n.fonte.nome())
    .bind(indicatore)
    .bind(misura.map(MisuraDelleEmissioni::nome))
    .bind(&testo)
    .execute(&mut **lavoro.tx())
    .await?;
    let dopo = foto(lavoro.tx(), id).await?;
    if prima != dopo {
        lavoro.storia_risorsa("standard_risposta", &id.to_string(), prima.as_ref(), dopo.as_ref()).await?;
    }
    lavoro.chiudi().await?;
    leggi_prospetto(&stato, &chi, &n.standard, n.esercizio, None).await.map(Json)
}

async fn risposta(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<(Uuid, String)> {
    sqlx::query_as("select esercizio, standard from standard_risposta where id = $1 for update")
        .bind(id)
        .fetch_optional(&mut **tx)
        .await?
        .ok_or_else(|| Errore::NonTrovato("La risposta non c'è".into()))
}

/// Toglie una risposta: il requisito torna senza.
#[utoipa::path(delete, path = "/api/standard/risposte/{id}", tag = "standard", operation_id = "standardRispostaElimina", params(("id" = Uuid, Path)),
    responses((status = 200, body = ProspettoDelloStandard), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail)))]
async fn elimina(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>) -> Esito<Json<ProspettoDelloStandard>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let (esercizio, standard) = risposta(lavoro.tx(), id).await?;
    esigi_quando_e_chi(lavoro.tx(), &chi, esercizio, Azione::Modificare).await?;
    let prima = foto(lavoro.tx(), id).await?;
    sqlx::query("delete from standard_risposta where id = $1").bind(id).execute(&mut **lavoro.tx()).await?;
    lavoro.storia_risorsa("standard_risposta", &id.to_string(), prima.as_ref(), None).await?;
    lavoro.chiudi().await?;
    leggi_prospetto(&stato, &chi, &standard, esercizio, None).await.map(Json)
}

/// Approva una risposta (chi ha `promuovere` su `_standard`).
#[utoipa::path(post, path = "/api/standard/risposte/{id}/approva", tag = "standard", operation_id = "standardRispostaApprova", params(("id" = Uuid, Path)),
    responses((status = 200, body = ProspettoDelloStandard), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn approva(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>) -> Esito<Json<ProspettoDelloStandard>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let (esercizio, standard) = risposta(lavoro.tx(), id).await?;
    esigi_quando_e_chi(lavoro.tx(), &chi, esercizio, Azione::Promuovere).await?;
    let gia: String = sqlx::query_scalar("select stato from standard_risposta where id = $1").bind(id).fetch_one(&mut **lavoro.tx()).await?;
    if gia == "approvata" {
        return Err(Errore::regola("standard.stato", "La risposta è già approvata"));
    }
    let prima = foto(lavoro.tx(), id).await?;
    sqlx::query("update standard_risposta set stato = 'approvata', approvata_da = $2, approvata_il = now() where id = $1").bind(id).bind(chi.id).execute(&mut **lavoro.tx()).await?;
    let dopo = foto(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("standard_risposta", &id.to_string(), prima.as_ref(), dopo.as_ref()).await?;
    lavoro.chiudi().await?;
    leggi_prospetto(&stato, &chi, &standard, esercizio, None).await.map(Json)
}

// ---------------------------------------------------------------------------------------------------------------
// Le regole sugli elementi
// ---------------------------------------------------------------------------------------------------------------

/// Un esercizio con risposte agli standard non si elimina (409).
pub struct RegoleStandard;

impl Regole for RegoleStandard {
    fn controlla<'a>(
        &'a self,
        _: &'a mut PgConnection,
        _: &'a Modello,
        _: &'a Collezione,
        _: &'a Chi,
        _: Option<&'a Transizione>,
        _: Option<Uuid>,
        _: &'a Map<String, Value>,
    ) -> Futuro<'a, Esito<()>> {
        Box::pin(async { Ok(()) })
    }

    fn controlla_eliminazione<'a>(
        &'a self,
        db: &'a mut PgConnection,
        _: &'a Modello,
        c: &'a Collezione,
        _: &'a Chi,
        id: Uuid,
        _: &'a Map<String, Value>,
    ) -> Futuro<'a, Esito<()>> {
        Box::pin(async move {
            if c.nome != "esercizi" {
                return Ok(());
            }
            let quante: i64 = sqlx::query_scalar("select count(*) from standard_risposta where esercizio = $1").bind(id).fetch_one(&mut *db).await?;
            if quante > 0 {
                return Err(Errore::Conflitto(format!("L'esercizio ha {quante} risposte agli standard: non si elimina")));
            }
            Ok(())
        })
    }
}

/// Un catalogo d'esempio, per le prove: uno standard inventato con quattro requisiti.
#[doc(hidden)]
pub fn catalogo_di_prova() -> Value {
    json!({ "standard": [{ "codice": "PROVA", "etichetta": "Standard di prova", "requisiti": [
        { "codice": "P-1", "titolo": "Emissioni di gas serra", "sezione": "Ambiente", "tipo": "quantitativo", "unita": "t CO2e", "obbligatorio": true },
        { "codice": "P-2", "titolo": "Pratiche chiuse nei tempi", "sezione": "Servizi", "tipo": "quantitativo", "unita": "%", "obbligatorio": true },
        { "codice": "P-3", "titolo": "Politica ambientale", "sezione": "Ambiente", "tipo": "qualitativo", "obbligatorio": true },
        { "codice": "P-4", "titolo": "Consumo d'acqua", "sezione": "Ambiente", "tipo": "quantitativo", "unita": "m³" } ] }] })
}

#[cfg(test)]
mod prove {
    use super::*;

    fn c() -> CatalogoDegliStandard {
        serde_json::from_value(catalogo_di_prova()).unwrap()
    }

    #[test]
    fn il_catalogo_si_controlla() {
        assert!(esigi_catalogo(&c()).is_ok());
        let mut x = c();
        x.standard[0].requisiti[1].codice = "P-1".into();
        assert!(esigi_catalogo(&x).is_err(), "il codice ripetuto");
        let mut x = c();
        x.standard[0].requisiti[2].unita = Some("pagine".into());
        assert!(esigi_catalogo(&x).is_err(), "un qualitativo con l'unità");
        let mut x = c();
        x.standard[0].requisiti.clear();
        assert!(esigi_catalogo(&x).is_err(), "senza requisiti");
    }

    #[test]
    fn la_copertura_e_i_conti() {
        use Copertura::*;
        use FonteDellaRisposta as F;
        assert_eq!(
            [copertura(true, None), copertura(false, None), copertura(true, Some((F::Omesso, false))), copertura(true, Some((F::Indicatore, true))), copertura(true, Some((F::Indicatore, false)))],
            [Mancante, NonRichiesto, Omesso, Coperto, SenzaValore]
        );
        let conti = conta(&[(true, Coperto, true), (true, Omesso, false), (true, Mancante, false), (true, SenzaValore, false), (false, NonRichiesto, false)]);
        assert_eq!(
            conti,
            ContiDelProspetto { requisiti: 5, obbligatori: 4, coperti: 1, omessi: 1, senza_valore: 1, mancanti: 1, approvati: 1, copertura: 50.0 }
        );
        assert_eq!(conta(&[]).copertura, 100.0);
    }
}
