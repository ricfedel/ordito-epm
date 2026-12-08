//! La carbon footprint di EPM (R9, `PIANO.md` §9): l'inventario delle emissioni di un esercizio.
//!
//! - **Il catalogo** viene dal pacchetto (`emissioni.json`, allineato a ogni avvio): le fonti, ciascuna con lo scope
//!   (1, 2, 3), l'unità del dato di attività e i **fattori di emissione per anno** (kg CO2e per unità, dall'anno in cui
//!   valgono). Un esercizio usa il fattore del suo anno: un fattore nuovo per gli anni dopo non cambia gli anni prima.
//!   Un catalogo nuovo non toglie una fonte che ha dati, e non cambia il fattore di un inventario chiuso (409).
//! - **I dati di attività**: in un esercizio, una fonte, una quantità nell'unità della fonte; la struttura (un nodo di
//!   un albero dell'esercizio) e il mese, se si sanno. Le emissioni di un dato sono la quantità per il fattore.
//! - **L'inventario** dell'esercizio: i totali in t CO2e per scope, per fonte, per struttura e per mese. Aperto, i dati
//!   si scrivono; **chiuso**, non cambiano più; si **riapre** col motivo.
//! - **Il riporto nel piano**: a inventario chiuso, il totale (o uno scope) diventa il consuntivo di un indicatore
//!   annuale dell'esercizio, in t CO2e coi decimali dell'indicatore, con le regole del piano (il calendario dei
//!   consuntivi, il profilo, lo stato del valore).
//! - **Chi**: la risorsa `_emissioni` dei ruoli: leggere l'inventario, creare i dati, modificare (correggerli,
//!   eliminarli, chiudere e riaprire, riportare). Chi scrive passa dal calendario (le fasi che aprono `_emissioni`) e
//!   dal profilo dell'esercizio.
//! - **La storia**: ogni scrittura è un `Lavoro`; ogni dato è la risorsa `emissioni_dato`, l'inventario
//!   `emissioni_inventario`, il catalogo `emissioni_catalogo`.

use std::collections::{BTreeMap, HashMap, HashSet};

use axum::Json;
use axum::extract::{Path, Query, State};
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
use ordito_ente::{Calendario, Persone};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value, json};
use sqlx::migrate::Migrator;
use sqlx::{PgConnection, Postgres, Transaction};
use utoipa::ToSchema;
use utoipa_axum::router::OpenApiRouter;
use utoipa_axum::routes;
use uuid::Uuid;

/// La risorsa dei ruoli e del calendario.
pub const RISORSA: &str = "_emissioni";
pub const ETICHETTA: &str = "Emissioni";

pub fn migrazioni(schema: &'static str) -> Migrator {
    ordito_base::avvio::migrazioni_del_prodotto(sqlx::migrate!("./migrations"), schema, "emissioni")
}

pub fn rotte() -> OpenApiRouter<Stato> {
    OpenApiRouter::new()
        .routes(routes!(leggi_catalogo, scrivi_catalogo))
        .routes(routes!(inventario))
        .routes(routes!(nuovo_dato))
        .routes(routes!(modifica_dato, elimina_dato))
        .routes(routes!(chiudi))
        .routes(routes!(riapri))
        .routes(routes!(riporta))
}

// ---------------------------------------------------------------------------------------------------------------
// Il contratto
// ---------------------------------------------------------------------------------------------------------------

/// Il catalogo delle fonti di emissione.
#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CatalogoDelleEmissioni {
    pub fonti: Vec<FonteDiEmissione>,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FonteDiEmissione {
    pub codice: String,
    pub etichetta: String,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub traduzioni: BTreeMap<String, String>,
    /// 1 le dirette, 2 l'energia comprata, 3 le altre indirette.
    pub scope: u8,
    /// Per lo scope 3, la categoria (per esempio «viaggi di lavoro»).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub categoria: Option<String>,
    /// L'unità del dato di attività: kWh, l, km, kg…
    pub unita: String,
    /// I fattori, dal più vecchio.
    pub fattori: Vec<FattoreDiEmissione>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct FattoreDiEmissione {
    /// Il primo anno in cui vale.
    pub dal_anno: i32,
    /// kg CO2e per unità di attività.
    pub kg_co2e: f64,
    /// Da dove viene.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub fonte: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum StatoDellInventario {
    Aperto,
    Chiuso,
}

/// Che cosa del totale si riporta nel piano.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum MisuraDaRiportare {
    Totale,
    Scope1,
    Scope2,
    Scope3,
}

/// Un dato di attività con le sue emissioni.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct DatoDiAttivita {
    pub id: Uuid,
    pub fonte: String,
    pub struttura: Option<Uuid>,
    pub mese: Option<i16>,
    pub quantita: f64,
    pub nota: Option<String>,
    /// Il fattore dell'anno; senza, se la fonte non ne ha uno per quell'anno.
    pub fattore: Option<f64>,
    /// kg CO2e.
    pub kg_co2e: Option<f64>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TotalePerScope {
    pub scope: u8,
    pub t_co2e: f64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TotalePerFonte {
    pub fonte: String,
    pub etichetta: String,
    pub scope: u8,
    pub unita: String,
    pub quantita: f64,
    pub fattore: Option<f64>,
    pub t_co2e: f64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TotalePerStruttura {
    /// Senza, i dati che non dicono la struttura.
    pub struttura: Option<Uuid>,
    pub posizione: Option<String>,
    pub titolo: Option<String>,
    pub t_co2e: f64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TotalePerMese {
    /// Senza, i dati dell'anno intero.
    pub mese: Option<i16>,
    pub t_co2e: f64,
}

#[derive(Debug, Default, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AzioniSullInventario {
    pub scrivere: bool,
    pub correggere: bool,
    pub chiudere: bool,
    pub riaprire: bool,
    pub riportare: bool,
}

/// L'inventario delle emissioni di un esercizio.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct InventarioDelleEmissioni {
    pub esercizio: Uuid,
    pub anno: Option<i32>,
    pub stato: StatoDellInventario,
    pub motivo: Option<String>,
    pub t_co2e: f64,
    pub per_scope: Vec<TotalePerScope>,
    pub per_fonte: Vec<TotalePerFonte>,
    pub per_struttura: Vec<TotalePerStruttura>,
    pub per_mese: Vec<TotalePerMese>,
    /// Le fonti dei dati che non hanno un fattore per l'anno: le loro emissioni mancano dai totali.
    pub senza_fattore: Vec<String>,
    pub dati: Vec<DatoDiAttivita>,
    pub puoi: AzioniSullInventario,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct NuovoDato {
    pub fonte: String,
    pub struttura: Option<Uuid>,
    pub mese: Option<i16>,
    pub quantita: f64,
    pub nota: Option<String>,
}

/// I campi da cambiare; un campo assente resta com'è, `null` lo vuota.
#[derive(Debug, Default, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ModificaDato {
    pub fonte: Option<String>,
    #[serde(default, with = "doppio")]
    #[schema(value_type = Option<Uuid>)]
    pub struttura: Option<Option<Uuid>>,
    #[serde(default, with = "doppio")]
    #[schema(value_type = Option<i16>)]
    pub mese: Option<Option<i16>>,
    pub quantita: Option<f64>,
    #[serde(default, with = "doppio")]
    #[schema(value_type = Option<String>)]
    pub nota: Option<Option<String>>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct MotivoDellInventario {
    pub motivo: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct RiportoNelPiano {
    /// Un indicatore annuale di un nodo dell'esercizio.
    pub indicatore: Uuid,
    pub misura: MisuraDaRiportare,
    /// Se il consuntivo esce dal target dove non c'è validazione, il piano la vuole.
    pub motivazione: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RiportoFatto {
    pub indicatore: Uuid,
    /// Il consuntivo scritto, in t CO2e, coi decimali dell'indicatore.
    pub consuntivo: f64,
}

/// Un campo che distingue l'assente dal `null`.
mod doppio {
    use serde::{Deserialize, Deserializer};

    pub fn deserialize<'de, D: Deserializer<'de>, T: Deserialize<'de>>(d: D) -> Result<Option<Option<T>>, D::Error> {
        Option::<T>::deserialize(d).map(Some)
    }
}

// ---------------------------------------------------------------------------------------------------------------
// Il catalogo
// ---------------------------------------------------------------------------------------------------------------

fn codice_valido(s: &str) -> bool {
    !s.is_empty() && s.len() <= 40 && s.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
}

/// I difetti di un catalogo.
pub fn esigi_catalogo(c: &CatalogoDelleEmissioni) -> Esito<()> {
    let mut codici = HashSet::new();
    for (i, f) in c.fonti.iter().enumerate() {
        let campo = |n: &str| format!("fonti[{i}].{n}");
        if !codice_valido(&f.codice) || !codici.insert(&f.codice) {
            return Err(Errore::campo(&campo("codice"), "Il codice è fatto di lettere, cifre, punti e trattini, e non si ripete"));
        }
        if f.etichetta.trim().is_empty() {
            return Err(Errore::campo(&campo("etichetta"), "Manca l'etichetta"));
        }
        for (l, x) in &f.traduzioni {
            if !ordito_dati::traduzioni::lingua_valida(l) || x.trim().is_empty() {
                return Err(Errore::campo(&campo("traduzioni"), format!("La traduzione «{l}» non va")));
            }
        }
        if !(1..=3).contains(&f.scope) {
            return Err(Errore::campo(&campo("scope"), "Lo scope è 1, 2 o 3"));
        }
        if f.unita.trim().is_empty() {
            return Err(Errore::campo(&campo("unita"), "Manca l'unità del dato di attività"));
        }
        if f.fattori.is_empty() {
            return Err(Errore::campo(&campo("fattori"), "La fonte ha almeno un fattore"));
        }
        for (j, x) in f.fattori.iter().enumerate() {
            if !(x.kg_co2e.is_finite() && x.kg_co2e >= 0.0) {
                return Err(Errore::campo(&campo(&format!("fattori[{j}].kgCo2e")), "Il fattore è un numero non negativo"));
            }
            if j > 0 && x.dal_anno <= f.fattori[j - 1].dal_anno {
                return Err(Errore::campo(&campo(&format!("fattori[{j}].dalAnno")), "I fattori vanno dal più vecchio, un anno ciascuno"));
            }
        }
    }
    Ok(())
}

impl FonteDiEmissione {
    /// Il fattore che vale nell'anno: l'ultimo che comincia non dopo.
    pub fn fattore(&self, anno: i32) -> Option<f64> {
        self.fattori.iter().rev().find(|f| f.dal_anno <= anno).map(|f| f.kg_co2e)
    }
}

impl CatalogoDelleEmissioni {
    pub fn fonte(&self, codice: &str) -> Option<&FonteDiEmissione> {
        self.fonti.iter().find(|f| f.codice == codice)
    }

    /// Le etichette nella lingua `lingua`, dove il catalogo le traduce.
    pub fn nella_lingua(mut self, lingua: Option<&str>) -> Self {
        if let Some(l) = lingua {
            for f in &mut self.fonti {
                if let Some(x) = f.traduzioni.get(l) {
                    f.etichetta = x.clone();
                }
            }
        }
        self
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

async fn catalogo(db: &mut PgConnection) -> Esito<CatalogoDelleEmissioni> {
    let d: Option<Value> = sqlx::query_scalar("select definizione from emissioni_catalogo where chiave = '*'").fetch_optional(&mut *db).await?;
    let d = d.ok_or_else(|| Errore::regola("emissioni.catalogo", "Manca il catalogo delle emissioni: lo dà il pacchetto (emissioni.json)"))?;
    serde_json::from_value(d).map_err(|e| Errore::Interno(e.into()))
}

/// Il catalogo delle fonti; con `lingua`, le etichette in quella lingua.
#[utoipa::path(get, path = "/api/emissioni/catalogo", tag = "emissioni", operation_id = "emissioniCatalogo", params(LinguaChiesta),
    responses((status = 200, body = CatalogoDelleEmissioni), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn leggi_catalogo(State(stato): State<Stato>, _chi: Chi, Query(l): Query<LinguaChiesta>) -> Esito<Json<CatalogoDelleEmissioni>> {
    let lingua = lingua_del_modello(&*stato.modello().await?, l.lingua.as_deref())?;
    let mut db = stato.db.acquire().await?;
    Ok(Json(catalogo(&mut db).await?.nella_lingua(lingua.as_deref())))
}

/// Scrive il catalogo (gli amministratori).
#[utoipa::path(put, path = "/api/emissioni/catalogo", tag = "emissioni", operation_id = "emissioniCatalogoScrivi", request_body = CatalogoDelleEmissioni,
    responses((status = 200, body = CatalogoDelleEmissioni), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail)))]
async fn scrivi_catalogo(State(stato): State<Stato>, chi: Chi, Corpo(c): Corpo<CatalogoDelleEmissioni>) -> Esito<Json<CatalogoDelleEmissioni>> {
    chi.esigi_amministratore()?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    scrivi_catalogo_in(&mut lavoro, &c).await?;
    lavoro.chiudi().await?;
    Ok(Json(c))
}

/// Scrive il catalogo nel lavoro, dopo i controlli; `false` se c'era già uguale. Lo usa anche il pacchetto. Non toglie
/// una fonte che ha dati, e non cambia il fattore che un inventario chiuso usa.
pub async fn scrivi_catalogo_in(lavoro: &mut Lavoro<'_>, c: &CatalogoDelleEmissioni) -> Esito<bool> {
    esigi_catalogo(c)?;
    let definizione = serde_json::to_value(c).map_err(|e| Errore::Interno(e.into()))?;
    let prima: Option<Value> = sqlx::query_scalar("select definizione from emissioni_catalogo where chiave = '*' for update").fetch_optional(&mut **lavoro.tx()).await?;
    if prima.as_ref() == Some(&definizione) {
        return Ok(false);
    }
    let usate: Vec<String> = sqlx::query_scalar("select distinct fonte from emissioni_dato").fetch_all(&mut **lavoro.tx()).await?;
    if let Some(f) = usate.iter().find(|f| c.fonte(f).is_none()) {
        return Err(Errore::Conflitto(format!("La fonte {f} ha dati di attività: non si toglie")));
    }
    if let Some(vecchio) = prima.as_ref().and_then(|p| serde_json::from_value::<CatalogoDelleEmissioni>(p.clone()).ok()) {
        let chiusi = fonti_degli_inventari_chiusi(lavoro.tx()).await?;
        for (anno, fonte) in chiusi {
            let (a, b) = (vecchio.fonte(&fonte).and_then(|f| f.fattore(anno)), c.fonte(&fonte).and_then(|f| f.fattore(anno)));
            if a != b {
                return Err(Errore::Conflitto(format!("L'inventario chiuso del {anno} usa il fattore di {fonte}: non cambia")));
            }
        }
    }
    sqlx::query("insert into emissioni_catalogo (chiave, definizione) values ('*', $1) on conflict (chiave) do update set definizione = excluded.definizione")
        .bind(&definizione)
        .execute(&mut **lavoro.tx())
        .await?;
    lavoro.storia_risorsa("emissioni_catalogo", "*", prima.as_ref(), Some(&definizione)).await?;
    Ok(true)
}

/// (anno, fonte) dei dati negli inventari chiusi.
async fn fonti_degli_inventari_chiusi(tx: &mut Transaction<'static, Postgres>) -> Esito<Vec<(i32, String)>> {
    let Some(s) = schema(tx).await? else { return Ok(Vec::new()) };
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "select distinct x.anno::int4, d.fonte from emissioni_dato d join emissioni_inventario i on i.esercizio = d.esercizio and i.stato = 'chiuso'
           join {s}.esercizi x on x.id = d.esercizio where x.anno is not null"
    )))
    .fetch_all(&mut **tx)
    .await?)
}

async fn schema(db: &mut PgConnection) -> Esito<Option<String>> {
    Ok(ordito_dati::tabelle::schema_del_prodotto(&mut *db).await?.map(|s| ordito_dati::tabelle::q(&s)))
}

// ---------------------------------------------------------------------------------------------------------------
// I conti
// ---------------------------------------------------------------------------------------------------------------

fn tonnellate(kg: f64) -> f64 {
    (kg / 1000.0 * 1000.0).round() / 1000.0
}

/// Un dato per i conti: la fonte, la struttura, il mese, la quantità.
pub struct DatoPerIlConto<'a> {
    pub fonte: &'a str,
    pub struttura: Option<Uuid>,
    pub mese: Option<i16>,
    pub quantita: f64,
}

/// I totali, in t CO2e.
#[derive(Debug, Default, PartialEq)]
pub struct Totali {
    pub totale: f64,
    pub per_scope: BTreeMap<u8, f64>,
    pub per_fonte: BTreeMap<String, (f64, f64)>,
    pub per_struttura: Vec<(Option<Uuid>, f64)>,
    pub per_mese: BTreeMap<Option<i16>, f64>,
    pub senza_fattore: Vec<String>,
}

/// I conti dell'inventario: ogni dato per il fattore del suo anno; i dati di una fonte senza fattore per l'anno non
/// entrano, e la fonte si dice.
pub fn conta(c: &CatalogoDelleEmissioni, anno: i32, dati: &[DatoPerIlConto]) -> Totali {
    let mut kg_scope: BTreeMap<u8, f64> = (1..=3).map(|s| (s, 0.0)).collect();
    let mut fonti: BTreeMap<String, (f64, f64)> = BTreeMap::new();
    let mut strutture: Vec<(Option<Uuid>, f64)> = Vec::new();
    let mut mesi: BTreeMap<Option<i16>, f64> = BTreeMap::new();
    let mut senza: Vec<String> = Vec::new();
    for d in dati {
        let Some(f) = c.fonte(d.fonte) else { continue };
        let Some(fattore) = f.fattore(anno) else {
            if !senza.iter().any(|x| x == d.fonte) {
                senza.push(d.fonte.to_owned());
            }
            continue;
        };
        let kg = d.quantita * fattore;
        *kg_scope.entry(f.scope).or_default() += kg;
        let e = fonti.entry(f.codice.clone()).or_default();
        e.0 += d.quantita;
        e.1 += kg;
        match strutture.iter_mut().find(|(s, _)| *s == d.struttura) {
            Some(x) => x.1 += kg,
            None => strutture.push((d.struttura, kg)),
        }
        *mesi.entry(d.mese).or_default() += kg;
    }
    let totale: f64 = kg_scope.values().sum();
    strutture.sort_by(|a, b| b.1.total_cmp(&a.1));
    Totali {
        totale: tonnellate(totale),
        per_scope: kg_scope.into_iter().map(|(s, kg)| (s, tonnellate(kg))).collect(),
        per_fonte: fonti.into_iter().map(|(k, (q, kg))| (k, (q, tonnellate(kg)))).collect(),
        per_struttura: strutture.into_iter().map(|(s, kg)| (s, tonnellate(kg))).collect(),
        per_mese: mesi.into_iter().map(|(m, kg)| (m, tonnellate(kg))).collect(),
        senza_fattore: senza,
    }
}

// ---------------------------------------------------------------------------------------------------------------
// L'inventario
// ---------------------------------------------------------------------------------------------------------------

async fn anno_di(db: &mut PgConnection, esercizio: Uuid) -> Esito<Option<i32>> {
    let c: Option<String> = sqlx::query_scalar("select collezione from elemento where id = $1").bind(esercizio).fetch_optional(&mut *db).await?;
    if c.as_deref() != Some("esercizi") {
        return Err(Errore::NonTrovato("L'esercizio non c'è".into()));
    }
    let Some(s) = schema(db).await? else { return Ok(None) };
    Ok(sqlx::query_scalar::<_, Option<i64>>(sqlx::AssertSqlSafe(format!("select anno::int8 from {s}.esercizi where id = $1")))
        .bind(esercizio)
        .fetch_optional(&mut *db)
        .await?
        .flatten()
        .map(|a| a as i32))
}

async fn stato_di(db: &mut PgConnection, esercizio: Uuid, blocca: bool) -> Esito<(StatoDellInventario, Option<String>)> {
    let per = if blocca { " for update" } else { "" };
    let r: Option<(String, Option<String>)> =
        sqlx::query_as(sqlx::AssertSqlSafe(format!("select stato, motivo from emissioni_inventario where esercizio = $1{per}"))).bind(esercizio).fetch_optional(&mut *db).await?;
    Ok(match r {
        Some((s, m)) if s == "chiuso" => (StatoDellInventario::Chiuso, m),
        Some((_, m)) => (StatoDellInventario::Aperto, m),
        None => (StatoDellInventario::Aperto, None),
    })
}

/// L'inventario delle emissioni di un esercizio: i dati e i totali; con `lingua`, le etichette e i titoli tradotti.
#[utoipa::path(get, path = "/api/emissioni/inventari/{esercizio}", tag = "emissioni", operation_id = "emissioniInventario",
    params(("esercizio" = Uuid, Path), LinguaChiesta),
    responses((status = 200, body = InventarioDelleEmissioni), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn inventario(State(stato): State<Stato>, chi: Chi, Path(esercizio): Path<Uuid>, Query(l): Query<LinguaChiesta>) -> Esito<Json<InventarioDelleEmissioni>> {
    leggi_inventario(&stato, &chi, esercizio, l.lingua.as_deref()).await.map(Json)
}

async fn leggi_inventario(stato: &Stato, chi: &Chi, esercizio: Uuid, lingua: Option<&str>) -> Esito<InventarioDelleEmissioni> {
    chi.ruolo.esigi(Azione::Leggere, RISORSA, ETICHETTA)?;
    let modello = stato.modello().await?;
    let lingua_etichette = lingua_del_modello(&modello, lingua)?;
    let lingua_dati = ordito_dati::traduzioni::lingua_chiesta(&modello, lingua)?;
    let mut db = stato.db.acquire().await?;
    let anno = anno_di(&mut db, esercizio).await?;
    let (stato_inv, motivo) = stato_di(&mut db, esercizio, false).await?;
    let c = catalogo(&mut db).await?.nella_lingua(lingua_etichette.as_deref());
    type Riga = (Uuid, String, Option<Uuid>, Option<i16>, f64, Option<String>);
    let righe: Vec<Riga> = sqlx::query_as(
        "select id, fonte, struttura, mese, quantita::float8, nota from emissioni_dato where esercizio = $1 order by fonte, mese nulls first, creato_il, id",
    )
    .bind(esercizio)
    .fetch_all(&mut *db)
    .await?;
    let a = anno.unwrap_or(i32::MIN);
    let conti = conta(
        &c,
        a,
        &righe.iter().map(|r| DatoPerIlConto { fonte: &r.1, struttura: r.2, mese: r.3, quantita: r.4 }).collect::<Vec<_>>(),
    );
    // I titoli delle strutture, dai loro alberi.
    let mut nodi = HashMap::new();
    let alberi: HashSet<Uuid> = {
        let ids: Vec<Uuid> = righe.iter().filter_map(|r| r.2).collect();
        sqlx::query_scalar("select distinct albero from albero_nodo where id = any($1)").bind(&ids).fetch_all(&mut *db).await?.into_iter().collect()
    };
    for albero in alberi {
        for n in ordito_albero::nodi_coi_titoli(&mut db, &modello, None, albero, lingua_dati.as_deref()).await? {
            nodi.insert(n.id, n);
        }
    }
    let gestore = chi.ruolo.puo(Azione::Modificare, RISORSA);
    let aperto = stato_inv == StatoDellInventario::Aperto;
    Ok(InventarioDelleEmissioni {
        esercizio,
        anno,
        stato: stato_inv,
        motivo,
        t_co2e: conti.totale,
        per_scope: conti.per_scope.iter().map(|(s, t)| TotalePerScope { scope: *s, t_co2e: *t }).collect(),
        per_fonte: conti
            .per_fonte
            .iter()
            .filter_map(|(k, (q, t))| {
                let f = c.fonte(k)?;
                Some(TotalePerFonte { fonte: k.clone(), etichetta: f.etichetta.clone(), scope: f.scope, unita: f.unita.clone(), quantita: *q, fattore: f.fattore(a), t_co2e: *t })
            })
            .collect(),
        per_struttura: conti
            .per_struttura
            .iter()
            .map(|(s, t)| {
                let n = s.and_then(|s| nodi.get(&s));
                TotalePerStruttura { struttura: *s, posizione: n.map(|n| n.posizione.clone()), titolo: n.and_then(|n| n.titolo.clone()), t_co2e: *t }
            })
            .collect(),
        per_mese: conti.per_mese.iter().map(|(m, t)| TotalePerMese { mese: *m, t_co2e: *t }).collect(),
        senza_fattore: conti.senza_fattore,
        dati: righe
            .into_iter()
            .map(|(id, fonte, struttura, mese, quantita, nota)| {
                let fattore = c.fonte(&fonte).and_then(|f| f.fattore(a));
                DatoDiAttivita { id, struttura, mese, quantita, nota, fattore, kg_co2e: fattore.map(|f| (quantita * f * 1000.0).round() / 1000.0), fonte }
            })
            .collect(),
        puoi: AzioniSullInventario {
            scrivere: aperto && chi.ruolo.puo(Azione::Creare, RISORSA),
            correggere: aperto && gestore,
            chiudere: aperto && gestore,
            riaprire: !aperto && gestore,
            riportare: !aperto && gestore && chi.ruolo.puo(Azione::Modificare, ordito_piano::RISORSA),
        },
    })
}

/// Il calendario e il profilo dell'esercizio, e l'inventario aperto (bloccato fino alla fine del lavoro).
async fn esigi_scrittura(tx: &mut Transaction<'static, Postgres>, chi: &Chi, esercizio: Uuid, azione: Azione) -> Esito<()> {
    chi.ruolo.esigi(azione, RISORSA, ETICHETTA)?;
    anno_di(tx, esercizio).await?;
    Calendario::default().esigi_risorsa(tx, RISORSA, ETICHETTA, esercizio).await?;
    Persone::esigi_su_risorsa(tx, chi, esercizio, RISORSA, ETICHETTA, azione).await?;
    sqlx::query("insert into emissioni_inventario (esercizio) values ($1) on conflict do nothing").bind(esercizio).execute(&mut **tx).await?;
    if stato_di(tx, esercizio, true).await?.0 == StatoDellInventario::Chiuso {
        return Err(Errore::Conflitto("L'inventario di questo esercizio è chiuso: i suoi dati non cambiano".into()));
    }
    Ok(())
}

/// I controlli di un dato: la fonte nel catalogo, la quantità, il mese, la struttura (un nodo aperto dell'esercizio).
async fn esigi_dato(tx: &mut Transaction<'static, Postgres>, esercizio: Uuid, fonte: &str, struttura: Option<Uuid>, mese: Option<i16>, quantita: f64) -> Esito<()> {
    if catalogo(tx).await?.fonte(fonte).is_none() {
        return Err(Errore::campo("fonte", format!("La fonte {fonte} non è nel catalogo")));
    }
    if !(quantita.is_finite() && quantita >= 0.0) {
        return Err(Errore::campo("quantita", "La quantità è un numero non negativo"));
    }
    if mese.is_some_and(|m| !(1..=12).contains(&m)) {
        return Err(Errore::campo("mese", "Il mese va da 1 a 12"));
    }
    if let Some(s) = struttura {
        let n = ordito_albero::nodo_di_esercizio(tx, s).await?.ok_or_else(|| Errore::campo("struttura", "Il nodo non c'è"))?;
        if n.esercizio != esercizio {
            return Err(Errore::regola("emissioni.struttura", format!("Il nodo {} è di un altro esercizio", n.codice)));
        }
        if n.chiuso {
            return Err(Errore::regola("emissioni.struttura", format!("Il nodo {} è chiuso", n.codice)));
        }
    }
    Ok(())
}

async fn foto_dato(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<Option<Value>> {
    Ok(sqlx::query_scalar(
        "select jsonb_build_object('esercizio', esercizio, 'fonte', fonte, 'struttura', struttura, 'mese', mese, 'quantita', quantita, 'nota', nota)
           from emissioni_dato where id = $1",
    )
    .bind(id)
    .fetch_optional(&mut **tx)
    .await?)
}

fn testo(s: Option<&str>) -> Option<String> {
    s.map(str::trim).filter(|s| !s.is_empty()).map(str::to_owned)
}

/// Un dato di attività nuovo, a inventario aperto.
#[utoipa::path(post, path = "/api/emissioni/inventari/{esercizio}/dati", tag = "emissioni", operation_id = "emissioniDatoCrea",
    params(("esercizio" = Uuid, Path)), request_body = NuovoDato,
    responses((status = 200, body = InventarioDelleEmissioni), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn nuovo_dato(State(stato): State<Stato>, chi: Chi, Path(esercizio): Path<Uuid>, Corpo(n): Corpo<NuovoDato>) -> Esito<Json<InventarioDelleEmissioni>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    esigi_scrittura(lavoro.tx(), &chi, esercizio, Azione::Creare).await?;
    esigi_dato(lavoro.tx(), esercizio, &n.fonte, n.struttura, n.mese, n.quantita).await?;
    let id = Uuid::new_v4();
    sqlx::query("insert into emissioni_dato (id, esercizio, fonte, struttura, mese, quantita, nota) values ($1, $2, $3, $4, $5, $6, $7)")
        .bind(id)
        .bind(esercizio)
        .bind(&n.fonte)
        .bind(n.struttura)
        .bind(n.mese)
        .bind(n.quantita)
        .bind(testo(n.nota.as_deref()))
        .execute(&mut **lavoro.tx())
        .await?;
    let dopo = foto_dato(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("emissioni_dato", &id.to_string(), None, dopo.as_ref()).await?;
    lavoro.chiudi().await?;
    leggi_inventario(&stato, &chi, esercizio, None).await.map(Json)
}

/// I totali dell'inventario di un esercizio e il suo stato, per chi li mostra altrove (il prospetto degli standard).
/// Senza catalogo, nessun totale.
pub async fn totali_dell_esercizio(db: &mut PgConnection, esercizio: Uuid) -> Esito<Option<(StatoDellInventario, Totali)>> {
    let d: Option<Value> = sqlx::query_scalar("select definizione from emissioni_catalogo where chiave = '*'").fetch_optional(&mut *db).await?;
    let Some(d) = d else { return Ok(None) };
    let c: CatalogoDelleEmissioni = serde_json::from_value(d).map_err(|e| Errore::Interno(e.into()))?;
    let anno = anno_di(&mut *db, esercizio).await?;
    let (stato, _) = stato_di(&mut *db, esercizio, false).await?;
    let righe: Vec<(String, Option<Uuid>, Option<i16>, f64)> =
        sqlx::query_as("select fonte, struttura, mese, quantita::float8 from emissioni_dato where esercizio = $1").bind(esercizio).fetch_all(&mut *db).await?;
    let dati: Vec<DatoPerIlConto> = righe.iter().map(|r| DatoPerIlConto { fonte: &r.0, struttura: r.1, mese: r.2, quantita: r.3 }).collect();
    Ok(Some((stato, conta(&c, anno.unwrap_or(i32::MIN), &dati))))
}

/// Il dato bloccato: (esercizio, fonte, struttura, mese, quantità, nota).
type RigaDato = (Uuid, String, Option<Uuid>, Option<i16>, f64, Option<String>);

async fn dato(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<RigaDato> {
    sqlx::query_as("select esercizio, fonte, struttura, mese, quantita::float8, nota from emissioni_dato where id = $1 for update")
        .bind(id)
        .fetch_optional(&mut **tx)
        .await?
        .ok_or_else(|| Errore::NonTrovato("Il dato non c'è".into()))
}

/// Corregge un dato, a inventario aperto.
#[utoipa::path(patch, path = "/api/emissioni/dati/{id}", tag = "emissioni", operation_id = "emissioniDatoModifica",
    params(("id" = Uuid, Path)), request_body = ModificaDato,
    responses((status = 200, body = InventarioDelleEmissioni), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn modifica_dato(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(x): Corpo<ModificaDato>) -> Esito<Json<InventarioDelleEmissioni>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let (esercizio, fonte, struttura, mese, quantita, nota) = dato(lavoro.tx(), id).await?;
    esigi_scrittura(lavoro.tx(), &chi, esercizio, Azione::Modificare).await?;
    let fonte = x.fonte.unwrap_or(fonte);
    let struttura = x.struttura.unwrap_or(struttura);
    let mese = x.mese.unwrap_or(mese);
    let quantita = x.quantita.unwrap_or(quantita);
    let nota = x.nota.map_or(nota, |n| testo(n.as_deref()));
    esigi_dato(lavoro.tx(), esercizio, &fonte, struttura, mese, quantita).await?;
    let prima = foto_dato(lavoro.tx(), id).await?;
    sqlx::query("update emissioni_dato set fonte = $2, struttura = $3, mese = $4, quantita = $5, nota = $6 where id = $1")
        .bind(id)
        .bind(&fonte)
        .bind(struttura)
        .bind(mese)
        .bind(quantita)
        .bind(&nota)
        .execute(&mut **lavoro.tx())
        .await?;
    let dopo = foto_dato(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("emissioni_dato", &id.to_string(), prima.as_ref(), dopo.as_ref()).await?;
    lavoro.chiudi().await?;
    leggi_inventario(&stato, &chi, esercizio, None).await.map(Json)
}

/// Elimina un dato, a inventario aperto.
#[utoipa::path(delete, path = "/api/emissioni/dati/{id}", tag = "emissioni", operation_id = "emissioniDatoElimina", params(("id" = Uuid, Path)),
    responses((status = 200, body = InventarioDelleEmissioni), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail)))]
async fn elimina_dato(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>) -> Esito<Json<InventarioDelleEmissioni>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let (esercizio, ..) = dato(lavoro.tx(), id).await?;
    esigi_scrittura(lavoro.tx(), &chi, esercizio, Azione::Modificare).await?;
    let prima = foto_dato(lavoro.tx(), id).await?;
    sqlx::query("delete from emissioni_dato where id = $1").bind(id).execute(&mut **lavoro.tx()).await?;
    lavoro.storia_risorsa("emissioni_dato", &id.to_string(), prima.as_ref(), None).await?;
    lavoro.chiudi().await?;
    leggi_inventario(&stato, &chi, esercizio, None).await.map(Json)
}

async fn foto_inventario(tx: &mut Transaction<'static, Postgres>, esercizio: Uuid) -> Esito<Option<Value>> {
    Ok(sqlx::query_scalar("select jsonb_build_object('stato', stato, 'motivo', motivo) from emissioni_inventario where esercizio = $1")
        .bind(esercizio)
        .fetch_optional(&mut **tx)
        .await?)
}

async fn cambia_stato(stato: &Stato, chi: &Chi, esercizio: Uuid, chiudere: bool, motivo: Option<String>) -> Esito<Json<InventarioDelleEmissioni>> {
    let motivo = testo(motivo.as_deref());
    if !chiudere && motivo.is_none() {
        return Err(Errore::campo("motivo", "Per riaprire l'inventario serve il motivo"));
    }
    let mut lavoro = Lavoro::apri(stato, chi, Motivo::Modifica, None).await?;
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    anno_di(lavoro.tx(), esercizio).await?;
    Calendario::default().esigi_risorsa(lavoro.tx(), RISORSA, ETICHETTA, esercizio).await?;
    Persone::esigi_su_risorsa(lavoro.tx(), chi, esercizio, RISORSA, ETICHETTA, Azione::Modificare).await?;
    sqlx::query("insert into emissioni_inventario (esercizio) values ($1) on conflict do nothing").bind(esercizio).execute(&mut **lavoro.tx()).await?;
    let (adesso, _) = stato_di(lavoro.tx(), esercizio, true).await?;
    if (adesso == StatoDellInventario::Chiuso) == chiudere {
        return Err(Errore::regola("emissioni.stato", if chiudere { "L'inventario è già chiuso" } else { "L'inventario è già aperto" }));
    }
    let prima = foto_inventario(lavoro.tx(), esercizio).await?;
    if chiudere {
        sqlx::query("update emissioni_inventario set stato = 'chiuso', chiuso_il = now() where esercizio = $1").bind(esercizio).execute(&mut **lavoro.tx()).await?;
    } else {
        sqlx::query("update emissioni_inventario set stato = 'aperto', chiuso_il = null, motivo = $2 where esercizio = $1")
            .bind(esercizio)
            .bind(&motivo)
            .execute(&mut **lavoro.tx())
            .await?;
    }
    let dopo = foto_inventario(lavoro.tx(), esercizio).await?;
    lavoro.storia_risorsa("emissioni_inventario", &esercizio.to_string(), prima.as_ref(), dopo.as_ref()).await?;
    lavoro.chiudi().await?;
    leggi_inventario(stato, chi, esercizio, None).await.map(Json)
}

/// Chiude l'inventario: i suoi dati non cambiano più, e i suoi totali si possono riportare nel piano.
#[utoipa::path(post, path = "/api/emissioni/inventari/{esercizio}/chiudi", tag = "emissioni", operation_id = "emissioniChiudi",
    params(("esercizio" = Uuid, Path)),
    responses((status = 200, body = InventarioDelleEmissioni), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn chiudi(State(stato): State<Stato>, chi: Chi, Path(esercizio): Path<Uuid>) -> Esito<Json<InventarioDelleEmissioni>> {
    cambia_stato(&stato, &chi, esercizio, true, None).await
}

/// Riapre l'inventario, col motivo.
#[utoipa::path(post, path = "/api/emissioni/inventari/{esercizio}/riapri", tag = "emissioni", operation_id = "emissioniRiapri",
    params(("esercizio" = Uuid, Path)), request_body = MotivoDellInventario,
    responses((status = 200, body = InventarioDelleEmissioni), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn riapri(State(stato): State<Stato>, chi: Chi, Path(esercizio): Path<Uuid>, Corpo(x): Corpo<MotivoDellInventario>) -> Esito<Json<InventarioDelleEmissioni>> {
    cambia_stato(&stato, &chi, esercizio, false, x.motivo).await
}

/// Riporta un totale dell'inventario chiuso nel piano: il consuntivo dell'indicatore annuale, in t CO2e.
#[utoipa::path(post, path = "/api/emissioni/inventari/{esercizio}/riporta", tag = "emissioni", operation_id = "emissioniRiporta",
    params(("esercizio" = Uuid, Path)), request_body = RiportoNelPiano,
    responses((status = 200, body = RiportoFatto), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn riporta(State(stato): State<Stato>, chi: Chi, Path(esercizio): Path<Uuid>, Corpo(x): Corpo<RiportoNelPiano>) -> Esito<Json<RiportoFatto>> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, Some("riporto dall'inventario delle emissioni")).await?;
    let anno = anno_di(lavoro.tx(), esercizio).await?;
    if stato_di(lavoro.tx(), esercizio, true).await?.0 != StatoDellInventario::Chiuso {
        return Err(Errore::regola("emissioni.stato", "Si riporta nel piano solo un inventario chiuso"));
    }
    let r: Option<(Uuid, String)> = sqlx::query_as("select nodo, periodicita from indicatore where id = $1").bind(x.indicatore).fetch_optional(&mut **lavoro.tx()).await?;
    let (nodo, periodicita) = r.ok_or_else(|| Errore::campo("indicatore", "L'indicatore non c'è"))?;
    if periodicita != "annuale" {
        return Err(Errore::regola("emissioni.indicatore", "Il totale dell'inventario è annuale: l'indicatore deve esserlo"));
    }
    let n = ordito_albero::nodo_di_esercizio(lavoro.tx(), nodo).await?.ok_or_else(|| Errore::NonTrovato("Il nodo dell'indicatore non c'è".into()))?;
    if n.esercizio != esercizio {
        return Err(Errore::regola("emissioni.indicatore", "L'indicatore è di un altro esercizio"));
    }
    let c = catalogo(lavoro.tx()).await?;
    let righe: Vec<(String, Option<Uuid>, Option<i16>, f64)> =
        sqlx::query_as("select fonte, struttura, mese, quantita::float8 from emissioni_dato where esercizio = $1").bind(esercizio).fetch_all(&mut **lavoro.tx()).await?;
    let conti = conta(
        &c,
        anno.unwrap_or(i32::MIN),
        &righe.iter().map(|r| DatoPerIlConto { fonte: &r.0, struttura: r.1, mese: r.2, quantita: r.3 }).collect::<Vec<_>>(),
    );
    if let Some(f) = conti.senza_fattore.first() {
        return Err(Errore::regola("emissioni.fattore", format!("La fonte {f} non ha un fattore per l'anno: il totale non è completo")));
    }
    let consuntivo = match x.misura {
        MisuraDaRiportare::Totale => conti.totale,
        MisuraDaRiportare::Scope1 => conti.per_scope.get(&1).copied().unwrap_or(0.0),
        MisuraDaRiportare::Scope2 => conti.per_scope.get(&2).copied().unwrap_or(0.0),
        MisuraDaRiportare::Scope3 => conti.per_scope.get(&3).copied().unwrap_or(0.0),
    };
    ordito_piano::scrivi_valore_in(&mut lavoro, &chi, x.indicatore, 1, None, Some(consuntivo), x.motivazione).await?;
    // Il piano lo arrotonda ai decimali dell'indicatore: si dice quello scritto.
    let consuntivo: Option<f64> =
        sqlx::query_scalar("select consuntivo::float8 from valore where indicatore = $1 and periodo = 1").bind(x.indicatore).fetch_one(&mut **lavoro.tx()).await?;
    let consuntivo = consuntivo.unwrap_or_default();
    lavoro.chiudi().await?;
    Ok(Json(RiportoFatto { indicatore: x.indicatore, consuntivo }))
}

// ---------------------------------------------------------------------------------------------------------------
// Le regole sugli elementi
// ---------------------------------------------------------------------------------------------------------------

/// Un esercizio con dati di attività non si elimina (409).
pub struct RegoleEmissioni;

impl Regole for RegoleEmissioni {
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
            let quanti: i64 = sqlx::query_scalar("select count(*) from emissioni_dato where esercizio = $1").bind(id).fetch_one(&mut *db).await?;
            if quanti > 0 {
                return Err(Errore::Conflitto(format!("L'esercizio ha {quanti} dati di attività delle emissioni: non si elimina")));
            }
            Ok(())
        })
    }
}

/// Un catalogo d'esempio, per le prove: tre fonti, una con due fattori.
#[doc(hidden)]
pub fn catalogo_di_prova() -> Value {
    json!({ "fonti": [
        { "codice": "GAS", "etichetta": "Gas naturale", "scope": 1, "unita": "m³", "fattori": [{ "dalAnno": 2020, "kgCo2e": 2.0 }] },
        { "codice": "ELE", "etichetta": "Energia elettrica", "scope": 2, "unita": "kWh", "fattori": [{ "dalAnno": 2020, "kgCo2e": 0.4 }, { "dalAnno": 2028, "kgCo2e": 0.3 }] },
        { "codice": "TRENO", "etichetta": "Viaggi in treno", "scope": 3, "categoria": "Viaggi di lavoro", "unita": "km", "fattori": [{ "dalAnno": 2030, "kgCo2e": 0.03 }] } ] })
}

#[cfg(test)]
mod prove {
    use super::*;

    fn c() -> CatalogoDelleEmissioni {
        serde_json::from_value(catalogo_di_prova()).unwrap()
    }

    #[test]
    fn il_catalogo_si_controlla() {
        assert!(esigi_catalogo(&c()).is_ok());
        let mut x = c();
        x.fonti[0].scope = 4;
        assert!(esigi_catalogo(&x).is_err(), "lo scope");
        let mut x = c();
        x.fonti[1].fattori[1].dal_anno = 2019;
        assert!(esigi_catalogo(&x).is_err(), "i fattori in ordine");
        let mut x = c();
        x.fonti[2].codice = "GAS".into();
        assert!(esigi_catalogo(&x).is_err(), "il codice ripetuto");
    }

    #[test]
    fn il_fattore_dell_anno() {
        let x = c();
        let ele = x.fonte("ELE").unwrap();
        assert_eq!([2019, 2020, 2027, 2028, 2035].map(|a| ele.fattore(a)), [None, Some(0.4), Some(0.4), Some(0.3), Some(0.3)]);
    }

    #[test]
    fn i_conti_dell_inventario() {
        let s = Uuid::from_u128(1);
        let dati = [
            DatoPerIlConto { fonte: "GAS", struttura: Some(s), mese: None, quantita: 1000.0 },
            DatoPerIlConto { fonte: "ELE", struttura: Some(s), mese: Some(1), quantita: 5000.0 },
            DatoPerIlConto { fonte: "ELE", struttura: None, mese: Some(2), quantita: 2500.0 },
            DatoPerIlConto { fonte: "TRENO", struttura: None, mese: None, quantita: 800.0 },
        ];
        // 2027: gas 2 t, elettricità (7500 · 0,4) 3 t, il treno senza fattore.
        let t = conta(&c(), 2027, &dati);
        assert_eq!((t.totale, t.per_scope.get(&1).copied(), t.per_scope.get(&2).copied(), t.per_scope.get(&3).copied()), (5.0, Some(2.0), Some(3.0), Some(0.0)));
        assert_eq!(t.senza_fattore, vec!["TRENO".to_owned()]);
        assert_eq!(t.per_struttura, vec![(Some(s), 4.0), (None, 1.0)]);
        assert_eq!(t.per_mese.get(&Some(2)).copied(), Some(1.0));
        assert_eq!(t.per_fonte.get("ELE").copied(), Some((7500.0, 3.0)));
        // 2030: l'elettricità col fattore nuovo, il treno c'è.
        let t = conta(&c(), 2030, &dati);
        assert_eq!((t.totale, t.senza_fattore.len()), (2.0 + 2.25 + 0.024, 0));
    }
}
