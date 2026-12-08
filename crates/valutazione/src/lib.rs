//! La valutazione individuale di EPM (R7, `PIANO.md` §9): la scheda di una persona in un esercizio.
//!
//! - **Il modello di scheda** viene dal pacchetto (`valutazione.json`, allineato a ogni avvio come i tipi d'albero):
//!   le sue parti, ciascuna col peso (la somma fa 100). La parte degli **obiettivi** prende nodi del piano
//!   dell'esercizio, quelli che portano indicatori; quella dei **comportamenti** ha le sue voci e una scala.
//! - **La scheda** è di una persona, ha un valutatore (un'altra persona) e un modello; una sola per persona, modello ed
//!   esercizio. Il flusso, in un posto solo ([`transita`]):
//!   - in **bozza** si scelgono gli obiettivi coi loro pesi; *assegna* la porta in **assegnata** (con la parte degli
//!     obiettivi, ne vuole almeno uno);
//!   - in assegnata il valutatore dà i punteggi delle voci; *valuta* la porta in **valutata**: vuole tutte le voci e il
//!     raggiungimento di ogni obiettivo, che si fissa nella scheda insieme al punteggio;
//!   - *riapri* (col motivo) la riporta da valutata ad assegnata; *chiudi* è la presa visione del valutato, col suo
//!     commento, e la porta in **chiusa**.
//! - **Il punteggio** ([`conta`]): degli obiettivi, la media dei raggiungimenti coi pesi; dei comportamenti, la media
//!   dei punteggi portati sulla scala da 0 a 100; il totale, le parti coi loro pesi. Prima della valutazione la scheda
//!   mostra il conto provvisorio, coi raggiungimenti di adesso.
//! - **Chi**: la risorsa `_valutazione` dei ruoli. Leggere le dà tutte; senza, ciascuno vede le schede dove è la persona
//!   o il valutatore. Creare le crea; modificare sceglie gli obiettivi, assegna e riapre, come il valutatore. Solo il
//!   valutatore dà i punteggi e valuta, solo il valutato prende visione (l'amministratore fa tutto). Chi agisce per il
//!   ruolo passa anche dal profilo dell'esercizio.
//! - **Quando**: ogni scrittura, tranne la presa visione, passa dal calendario (le fasi che aprono `_valutazione`).
//! - **La storia**: ogni scrittura è un `Lavoro`; la scheda intera (obiettivi e voci compresi) è la risorsa `scheda`.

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
use utoipa::{IntoParams, ToSchema};
use utoipa_axum::router::OpenApiRouter;
use utoipa_axum::routes;
use uuid::Uuid;

/// La risorsa dei ruoli e del calendario.
pub const RISORSA: &str = "_valutazione";
pub const ETICHETTA: &str = "Valutazione individuale";

pub fn migrazioni(schema: &'static str) -> Migrator {
    ordito_base::avvio::migrazioni_del_prodotto(sqlx::migrate!("./migrations"), schema, "valutazione")
}

pub fn rotte() -> OpenApiRouter<Stato> {
    OpenApiRouter::new()
        .routes(routes!(modelli))
        .routes(routes!(scrivi_modello))
        .routes(routes!(elenco, crea))
        .routes(routes!(leggi))
        .routes(routes!(scrivi_obiettivi))
        .routes(routes!(scrivi_voci))
        .routes(routes!(assegna))
        .routes(routes!(valuta_scheda))
        .routes(routes!(riapri))
        .routes(routes!(chiudi))
}

// ---------------------------------------------------------------------------------------------------------------
// Il contratto
// ---------------------------------------------------------------------------------------------------------------

/// Un modello di scheda: le parti coi loro pesi.
#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ModelloDiScheda {
    pub nome: String,
    pub etichetta: String,
    /// L'etichetta nelle altre lingue del modello dei dati.
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub traduzioni: BTreeMap<String, String>,
    pub parti: Vec<ParteDellaScheda>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum TipoDiParte {
    /// Nodi del piano dell'esercizio, col loro raggiungimento.
    Obiettivi,
    /// Voci con un punteggio su una scala.
    Comportamenti,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ParteDellaScheda {
    pub tipo: TipoDiParte,
    pub etichetta: String,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub traduzioni: BTreeMap<String, String>,
    /// Il peso nel punteggio, in percentuale: le parti fanno 100.
    pub peso: f64,
    /// Per i comportamenti: la scala dei punteggi.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub scala: Option<ScalaDeiPunteggi>,
    /// Per i comportamenti: le voci.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub voci: Vec<VoceDelModello>,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ScalaDeiPunteggi {
    pub min: f64,
    pub max: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct VoceDelModello {
    pub codice: String,
    pub etichetta: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub descrizione: Option<String>,
    /// L'etichetta nelle altre lingue.
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub traduzioni: BTreeMap<String, String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum StatoDellaScheda {
    Bozza,
    Assegnata,
    Valutata,
    Chiusa,
}

impl StatoDellaScheda {
    fn da(s: &str) -> Self {
        match s {
            "assegnata" => Self::Assegnata,
            "valutata" => Self::Valutata,
            "chiusa" => Self::Chiusa,
            _ => Self::Bozza,
        }
    }
    fn nome(self) -> &'static str {
        match self {
            Self::Bozza => "bozza",
            Self::Assegnata => "assegnata",
            Self::Valutata => "valutata",
            Self::Chiusa => "chiusa",
        }
    }
}

/// Le azioni sulla scheda, ciascuna con la sua operazione.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AzioneSullaScheda {
    Assegna,
    Valuta,
    Riapri,
    Chiudi,
}

/// Una persona come la mostra la scheda.
#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PersonaDellaScheda {
    pub id: Uuid,
    /// Cognome e nome.
    pub nome: String,
}

/// Una scheda nell'elenco.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SchedaInElenco {
    pub id: Uuid,
    pub modello: String,
    pub etichetta: String,
    pub esercizio: Uuid,
    pub persona: PersonaDellaScheda,
    pub valutatore: PersonaDellaScheda,
    pub stato: StatoDellaScheda,
    pub punteggio: Option<f64>,
}

/// Un obiettivo della scheda: il nodo, il peso, il raggiungimento (fissato dalla valutazione in poi; prima, quello di
/// adesso).
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ObiettivoDellaScheda {
    pub nodo: Uuid,
    pub albero: Uuid,
    pub codice: String,
    pub posizione: String,
    /// Chi legge la scheda vede i titoli dei suoi obiettivi, anche senza leggere la collezione.
    pub titolo: Option<String>,
    pub chiuso: bool,
    pub peso: f64,
    pub raggiungimento: Option<f64>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct VoceDellaScheda {
    pub codice: String,
    pub punteggio: Option<f64>,
    pub nota: Option<String>,
}

/// Una parte nel conto: il suo punteggio da 0 a 100, se completo.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ParteNelConto {
    pub tipo: TipoDiParte,
    pub peso: f64,
    pub punteggio: Option<f64>,
}

/// Che cosa può fare chi legge, adesso (fuori dal calendario, che decide alla scrittura).
#[derive(Debug, Default, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AzioniPossibili {
    pub obiettivi: bool,
    pub voci: bool,
    pub assegna: bool,
    pub valuta: bool,
    pub riapri: bool,
    pub chiudi: bool,
}

/// Una scheda intera.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SchedaDiValutazione {
    pub id: Uuid,
    /// Il modello, nella lingua chiesta.
    pub modello: ModelloDiScheda,
    pub esercizio: Uuid,
    pub persona: PersonaDellaScheda,
    pub valutatore: PersonaDellaScheda,
    pub stato: StatoDellaScheda,
    pub obiettivi: Vec<ObiettivoDellaScheda>,
    pub voci: Vec<VoceDellaScheda>,
    pub parti: Vec<ParteNelConto>,
    /// Fissato dalla valutazione; prima, il conto provvisorio (se completo).
    pub punteggio: Option<f64>,
    pub provvisorio: bool,
    pub nota: Option<String>,
    pub commento: Option<String>,
    /// Perché è stata riaperta, l'ultima volta.
    pub motivo: Option<String>,
    pub puoi: AzioniPossibili,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct NuovaScheda {
    pub modello: String,
    pub esercizio: Uuid,
    pub persona: Uuid,
    pub valutatore: Uuid,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ObiettivoAssegnato {
    pub nodo: Uuid,
    pub peso: f64,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct PunteggioDellaVoce {
    pub codice: String,
    /// Senza, il punteggio si toglie.
    pub punteggio: Option<f64>,
    pub nota: Option<String>,
}

#[derive(Debug, Default, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CorpoDellaTransizione {
    /// Per riaprire: obbligatorio.
    pub motivo: Option<String>,
    /// Per valutare: la nota del valutatore.
    pub nota: Option<String>,
    /// Per chiudere: il commento del valutato.
    pub commento: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
#[serde(deny_unknown_fields)]
pub struct FiltroSchede {
    pub esercizio: Option<Uuid>,
    pub persona: Option<Uuid>,
    /// Una delle lingue del modello dei dati, per le etichette dei modelli.
    pub lingua: Option<String>,
}

// ---------------------------------------------------------------------------------------------------------------
// I modelli
// ---------------------------------------------------------------------------------------------------------------

fn nome_semplice(s: &str) -> bool {
    !s.is_empty() && s.len() <= 60 && s.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '_')
}

fn codice_valido(s: &str) -> bool {
    !s.is_empty() && s.len() <= 40 && s.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
}

fn esigi_traduzioni(campo: &str, t: &BTreeMap<String, String>) -> Esito<()> {
    for (l, x) in t {
        if !ordito_dati::traduzioni::lingua_valida(l) {
            return Err(Errore::campo(campo, format!("«{l}» non è un codice di lingua (it, en, de-CH)")));
        }
        if x.trim().is_empty() {
            return Err(Errore::campo(&format!("{campo}.{l}"), "Manca l'etichetta"));
        }
    }
    Ok(())
}

/// I difetti di un modello di scheda.
pub fn esigi_modello(m: &ModelloDiScheda) -> Esito<()> {
    if !nome_semplice(&m.nome) {
        return Err(Errore::campo("nome", "Il nome è fatto di lettere minuscole, cifre e trattini bassi"));
    }
    if m.etichetta.trim().is_empty() {
        return Err(Errore::campo("etichetta", "Manca l'etichetta"));
    }
    esigi_traduzioni("traduzioni", &m.traduzioni)?;
    if m.parti.is_empty() {
        return Err(Errore::campo("parti", "La scheda ha almeno una parte"));
    }
    let mut tipi = HashSet::new();
    for (i, p) in m.parti.iter().enumerate() {
        let campo = |nome: &str| format!("parti[{i}].{nome}");
        if !tipi.insert(p.tipo) {
            return Err(Errore::campo(&campo("tipo"), "Ogni tipo di parte compare una volta"));
        }
        if p.etichetta.trim().is_empty() {
            return Err(Errore::campo(&campo("etichetta"), "Manca l'etichetta"));
        }
        esigi_traduzioni(&campo("traduzioni"), &p.traduzioni)?;
        if !(0.0..=100.0).contains(&p.peso) {
            return Err(Errore::campo(&campo("peso"), "Il peso va da 0 a 100"));
        }
        match p.tipo {
            TipoDiParte::Obiettivi => {
                if p.scala.is_some() || !p.voci.is_empty() {
                    return Err(Errore::campo(&campo("voci"), "Gli obiettivi vengono dal piano: niente voci né scala"));
                }
            }
            TipoDiParte::Comportamenti => {
                let s = p.scala.ok_or_else(|| Errore::campo(&campo("scala"), "I comportamenti vogliono una scala"))?;
                if !(s.min.is_finite() && s.max.is_finite() && s.min < s.max) {
                    return Err(Errore::campo(&campo("scala"), "Il minimo della scala sta sotto il massimo"));
                }
                if p.voci.is_empty() {
                    return Err(Errore::campo(&campo("voci"), "I comportamenti hanno almeno una voce"));
                }
                let mut codici = HashSet::new();
                for (j, v) in p.voci.iter().enumerate() {
                    if !codice_valido(&v.codice) {
                        return Err(Errore::campo(&campo(&format!("voci[{j}].codice")), "Il codice è fatto di lettere, cifre, punti e trattini (al più 40)"));
                    }
                    if !codici.insert(&v.codice) {
                        return Err(Errore::campo(&campo(&format!("voci[{j}].codice")), format!("Il codice {} è ripetuto", v.codice)));
                    }
                    if v.etichetta.trim().is_empty() {
                        return Err(Errore::campo(&campo(&format!("voci[{j}].etichetta")), "Manca l'etichetta"));
                    }
                    esigi_traduzioni(&campo(&format!("voci[{j}].traduzioni")), &v.traduzioni)?;
                }
            }
        }
    }
    let totale: f64 = m.parti.iter().map(|p| p.peso).sum();
    if (totale - 100.0).abs() > 0.001 {
        return Err(Errore::campo("parti", format!("I pesi delle parti fanno {totale}, non 100")));
    }
    Ok(())
}

impl ModelloDiScheda {
    /// Le etichette nella lingua `lingua`, dove il modello le traduce.
    pub fn nella_lingua(mut self, lingua: Option<&str>) -> Self {
        let Some(l) = lingua else { return self };
        let metti = |e: &mut String, t: &BTreeMap<String, String>| {
            if let Some(x) = t.get(l) {
                *e = x.clone();
            }
        };
        metti(&mut self.etichetta, &self.traduzioni);
        for p in &mut self.parti {
            metti(&mut p.etichetta, &p.traduzioni);
            for v in &mut p.voci {
                metti(&mut v.etichetta, &v.traduzioni);
            }
        }
        self
    }

    fn parte(&self, tipo: TipoDiParte) -> Option<&ParteDellaScheda> {
        self.parti.iter().find(|p| p.tipo == tipo)
    }
}

/// La lingua chiesta, se è una delle lingue del modello dei dati oltre la principale; un codice che non ha è un 400.
fn lingua_del_modello(modello: &Modello, chiesta: Option<&str>) -> Esito<Option<String>> {
    match chiesta.map(str::trim).filter(|l| !l.is_empty()) {
        None => Ok(None),
        Some(l) if modello.lingue.first().is_some_and(|p| p == l) => Ok(None),
        Some(l) if modello.lingue.iter().any(|x| x == l) => Ok(Some(l.to_owned())),
        Some(l) => Err(Errore::campo("lingua", format!("La lingua «{l}» non è fra quelle del modello"))),
    }
}

/// I modelli di scheda; con `lingua`, le etichette in quella lingua dove il modello le traduce.
#[utoipa::path(get, path = "/api/valutazione/modelli", tag = "valutazione", operation_id = "valutazioneModelli", params(LinguaChiesta),
    responses((status = 200, body = Vec<ModelloDiScheda>), (status = 400, body = ordito_base::errore::ProblemDetail)))]
async fn modelli(State(stato): State<Stato>, _chi: Chi, Query(l): Query<LinguaChiesta>) -> Esito<Json<Vec<ModelloDiScheda>>> {
    let lingua = lingua_del_modello(&*stato.modello().await?, l.lingua.as_deref())?;
    let mut db = stato.db.acquire().await?;
    Ok(Json(tutti_i_modelli(&mut db).await?.into_iter().map(|m| m.nella_lingua(lingua.as_deref())).collect()))
}

async fn tutti_i_modelli(db: &mut PgConnection) -> Esito<Vec<ModelloDiScheda>> {
    let righe: Vec<(Value,)> = sqlx::query_as("select definizione from valutazione_modello order by nome").fetch_all(&mut *db).await?;
    righe.into_iter().map(|(d,)| serde_json::from_value(d).map_err(|e| Errore::Interno(e.into()))).collect()
}

async fn modello_di(db: &mut PgConnection, nome: &str) -> Esito<ModelloDiScheda> {
    let d: Option<(Value,)> = sqlx::query_as("select definizione from valutazione_modello where nome = $1").bind(nome).fetch_optional(&mut *db).await?;
    let (d,) = d.ok_or_else(|| Errore::regola("valutazione.modello", format!("Il modello di scheda «{nome}» non c'è")))?;
    serde_json::from_value(d).map_err(|e| Errore::Interno(e.into()))
}

/// Scrive un modello di scheda (gli amministratori).
#[utoipa::path(put, path = "/api/valutazione/modelli/{nome}", tag = "valutazione", operation_id = "valutazioneModelloScrivi",
    params(("nome" = String, Path)), request_body = ModelloDiScheda,
    responses((status = 200, body = ModelloDiScheda), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail)))]
async fn scrivi_modello(State(stato): State<Stato>, chi: Chi, Path(nome): Path<String>, Corpo(m): Corpo<ModelloDiScheda>) -> Esito<Json<ModelloDiScheda>> {
    chi.esigi_amministratore()?;
    if m.nome != nome {
        return Err(Errore::campo("nome", "Il nome del corpo non è quello dell'indirizzo"));
    }
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    scrivi_modello_in(&mut lavoro, &m).await?;
    lavoro.chiudi().await?;
    Ok(Json(m))
}

/// Scrive un modello di scheda nel lavoro, dopo i controlli; `false` se c'era già uguale. Lo usa anche il pacchetto
/// d'installazione, a ogni avvio. Un modello che ha già schede non cambia le sue voci: se ne toglie una, 409.
pub async fn scrivi_modello_in(lavoro: &mut Lavoro<'_>, m: &ModelloDiScheda) -> Esito<bool> {
    esigi_modello(m)?;
    let definizione = serde_json::to_value(m).map_err(|e| Errore::Interno(e.into()))?;
    let prima: Option<(Value,)> = sqlx::query_as("select definizione from valutazione_modello where nome = $1 for update").bind(&m.nome).fetch_optional(&mut **lavoro.tx()).await?;
    if prima.as_ref().is_some_and(|p| p.0 == definizione) {
        return Ok(false);
    }
    let codici: HashSet<&str> = m.parti.iter().flat_map(|p| p.voci.iter().map(|v| v.codice.as_str())).collect();
    let usati: Vec<String> = sqlx::query_scalar("select distinct v.codice from scheda_voce v join scheda s on s.id = v.scheda where s.modello = $1")
        .bind(&m.nome)
        .fetch_all(&mut **lavoro.tx())
        .await?;
    if let Some(c) = usati.iter().find(|c| !codici.contains(c.as_str())) {
        return Err(Errore::Conflitto(format!("La voce {c} ha già punteggi nelle schede di «{}»: non si toglie", m.etichetta)));
    }
    sqlx::query("insert into valutazione_modello (nome, definizione) values ($1, $2) on conflict (nome) do update set definizione = excluded.definizione")
        .bind(&m.nome)
        .bind(&definizione)
        .execute(&mut **lavoro.tx())
        .await?;
    lavoro.storia_risorsa("valutazione_modello", &m.nome, prima.as_ref().map(|p| &p.0), Some(&definizione)).await?;
    Ok(true)
}

// ---------------------------------------------------------------------------------------------------------------
// Il conto e il flusso
// ---------------------------------------------------------------------------------------------------------------

fn arrotonda(x: f64) -> f64 {
    (x * 10.0).round() / 10.0
}

/// Il conto di una scheda: il punteggio di ogni parte (nell'ordine del modello) e il totale, dove sono completi.
/// `obiettivi` sono (peso, raggiungimento); `voci` i punteggi dati, per codice.
pub fn conta(modello: &ModelloDiScheda, obiettivi: &[(f64, Option<f64>)], voci: &HashMap<String, f64>) -> (Vec<Option<f64>>, Option<f64>) {
    let parti: Vec<Option<f64>> = modello
        .parti
        .iter()
        .map(|p| match p.tipo {
            TipoDiParte::Obiettivi => {
                let peso: f64 = obiettivi.iter().map(|(w, _)| w).sum();
                let tutti: Option<Vec<(f64, f64)>> = obiettivi.iter().map(|(w, r)| r.map(|r| (*w, r))).collect();
                tutti.filter(|_| peso > 0.0).map(|t| arrotonda(t.iter().map(|(w, r)| w * r).sum::<f64>() / peso))
            }
            TipoDiParte::Comportamenti => {
                let s = p.scala?;
                let tutti: Option<Vec<f64>> = p.voci.iter().map(|v| voci.get(&v.codice).map(|x| (x - s.min) / (s.max - s.min) * 100.0)).collect();
                tutti.filter(|t| !t.is_empty()).map(|t| arrotonda(t.iter().sum::<f64>() / t.len() as f64))
            }
        })
        .collect();
    let totale = modello
        .parti
        .iter()
        .zip(&parti)
        .map(|(p, x)| if p.peso == 0.0 { Some(0.0) } else { x.map(|x| x * p.peso / 100.0) })
        .sum::<Option<f64>>()
        .map(arrotonda);
    (parti, totale)
}

/// Le transizioni della scheda, in un posto solo: lo stato dopo `azione` da `da`.
pub fn transita(azione: AzioneSullaScheda, da: StatoDellaScheda, motivo: Option<&str>) -> Esito<StatoDellaScheda> {
    use AzioneSullaScheda as A;
    use StatoDellaScheda as S;
    let a = match (azione, da) {
        (A::Assegna, S::Bozza) => S::Assegnata,
        (A::Valuta, S::Assegnata) => S::Valutata,
        (A::Riapri, S::Valutata) => {
            if motivo.is_none_or(|m| m.trim().is_empty()) {
                return Err(Errore::campo("motivo", "Per riaprire una scheda serve il motivo"));
            }
            S::Assegnata
        }
        (A::Chiudi, S::Valutata) => S::Chiusa,
        _ => return Err(Errore::regola("valutazione.stato", format!("Da «{}» la scheda non può «{}»", da.nome(), nome_azione(azione)))),
    };
    Ok(a)
}

fn nome_azione(a: AzioneSullaScheda) -> &'static str {
    match a {
        AzioneSullaScheda::Assegna => "assegna",
        AzioneSullaScheda::Valuta => "valuta",
        AzioneSullaScheda::Riapri => "riapri",
        AzioneSullaScheda::Chiudi => "chiudi",
    }
}

// ---------------------------------------------------------------------------------------------------------------
// Chi è chi
// ---------------------------------------------------------------------------------------------------------------

async fn schema(db: &mut PgConnection) -> Esito<String> {
    ordito_dati::tabelle::schema_del_prodotto(&mut *db)
        .await?
        .map(|s| ordito_dati::tabelle::q(&s))
        .ok_or_else(|| Errore::Interno(anyhow::anyhow!("la valutazione vuole le tabelle del prodotto")))
}

/// Le persone di chi agisce: quelle col suo utente.
async fn persone_di(db: &mut PgConnection, chi: &Chi) -> Esito<Vec<Uuid>> {
    let s = schema(&mut *db).await?;
    Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(format!("select id from {s}.persone where utente = $1"))).bind(chi.id).fetch_all(&mut *db).await?)
}

async fn nomi_delle_persone(db: &mut PgConnection, ids: &[Uuid]) -> Esito<HashMap<Uuid, String>> {
    let s = schema(&mut *db).await?;
    let righe: Vec<(Uuid, String)> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "select id, trim(coalesce(cognome, '') || ' ' || coalesce(nome, '')) from {s}.persone where id = any($1)"
    )))
    .bind(ids)
    .fetch_all(&mut *db)
    .await?;
    Ok(righe.into_iter().collect())
}

/// Che cosa è chi rispetto alla scheda.
struct Ruoli {
    valutatore: bool,
    valutato: bool,
    /// Il ruolo dà `modificare` su `_valutazione` (l'amministratore compreso).
    gestore: bool,
    amministratore: bool,
}

async fn ruoli(db: &mut PgConnection, chi: &Chi, persona: Uuid, valutatore: Uuid) -> Esito<Ruoli> {
    let mie = persone_di(db, chi).await?;
    Ok(Ruoli {
        valutatore: mie.contains(&valutatore),
        valutato: mie.contains(&persona),
        gestore: chi.ruolo.puo(Azione::Modificare, RISORSA),
        amministratore: chi.ruolo.amministratore,
    })
}

fn azioni(r: &Ruoli, stato: StatoDellaScheda) -> AzioniPossibili {
    use StatoDellaScheda as S;
    let organizza = r.valutatore || r.gestore;
    let valuta = r.valutatore || r.amministratore;
    AzioniPossibili {
        obiettivi: organizza && stato == S::Bozza,
        assegna: organizza && stato == S::Bozza,
        voci: valuta && stato == S::Assegnata,
        valuta: valuta && stato == S::Assegnata,
        riapri: organizza && stato == S::Valutata,
        chiudi: (r.valutato || r.amministratore) && stato == S::Valutata,
    }
}

/// Il calendario dell'esercizio; e, per chi agisce col ruolo e non come valutatore, il profilo.
async fn esigi_quando(tx: &mut Transaction<'static, Postgres>, chi: &Chi, esercizio: Uuid, per_ruolo: bool) -> Esito<()> {
    Calendario::default().esigi_risorsa(tx, RISORSA, ETICHETTA, esercizio).await?;
    if per_ruolo {
        Persone::esigi_su_risorsa(tx, chi, esercizio, RISORSA, ETICHETTA, Azione::Modificare).await?;
    }
    Ok(())
}

// ---------------------------------------------------------------------------------------------------------------
// Le schede
// ---------------------------------------------------------------------------------------------------------------

#[derive(sqlx::FromRow)]
struct RigaScheda {
    id: Uuid,
    modello: String,
    esercizio: Uuid,
    persona: Uuid,
    valutatore: Uuid,
    stato: String,
    punteggio: Option<f64>,
    nota: Option<String>,
    commento: Option<String>,
    motivo: Option<String>,
}

const SCHEDA: &str = "select id, modello, esercizio, persona, valutatore, stato, punteggio::float8 as punteggio, nota, commento, motivo from scheda";

async fn riga(db: &mut PgConnection, id: Uuid, blocca: bool) -> Esito<RigaScheda> {
    let per = if blocca { " for update" } else { "" };
    sqlx::query_as(sqlx::AssertSqlSafe(format!("{SCHEDA} where id = $1{per}")))
        .bind(id)
        .fetch_optional(&mut *db)
        .await?
        .ok_or_else(|| Errore::NonTrovato("La scheda non c'è".into()))
}

/// Le schede che chi legge vede: con `leggere` su `_valutazione` tutte, se no quelle dove è persona o valutatore.
#[utoipa::path(get, path = "/api/valutazione/schede", tag = "valutazione", operation_id = "valutazioneSchede", params(FiltroSchede),
    responses((status = 200, body = Vec<SchedaInElenco>), (status = 400, body = ordito_base::errore::ProblemDetail)))]
async fn elenco(State(stato): State<Stato>, chi: Chi, Query(f): Query<FiltroSchede>) -> Esito<Json<Vec<SchedaInElenco>>> {
    let lingua = lingua_del_modello(&*stato.modello().await?, f.lingua.as_deref())?;
    let mut db = stato.db.acquire().await?;
    let tutte = chi.ruolo.puo(Azione::Leggere, RISORSA);
    let mie = persone_di(&mut db, &chi).await?;
    let righe: Vec<RigaScheda> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "{SCHEDA} where ($1::uuid is null or esercizio = $1) and ($2::uuid is null or persona = $2)
            and ($3 or persona = any($4) or valutatore = any($4)) order by creata_il, id"
    )))
    .bind(f.esercizio)
    .bind(f.persona)
    .bind(tutte)
    .bind(&mie)
    .fetch_all(&mut *db)
    .await?;
    let modelli: HashMap<String, String> =
        tutti_i_modelli(&mut db).await?.into_iter().map(|m| m.nella_lingua(lingua.as_deref())).map(|m| (m.nome, m.etichetta)).collect();
    let ids: Vec<Uuid> = righe.iter().flat_map(|r| [r.persona, r.valutatore]).collect();
    let nomi = nomi_delle_persone(&mut db, &ids).await?;
    let persona = |id: Uuid| PersonaDellaScheda { id, nome: nomi.get(&id).cloned().unwrap_or_default() };
    let mut schede: Vec<SchedaInElenco> = righe
        .into_iter()
        .map(|r| SchedaInElenco {
            id: r.id,
            etichetta: modelli.get(&r.modello).cloned().unwrap_or_else(|| r.modello.clone()),
            modello: r.modello,
            esercizio: r.esercizio,
            persona: persona(r.persona),
            valutatore: persona(r.valutatore),
            stato: StatoDellaScheda::da(&r.stato),
            punteggio: r.punteggio,
        })
        .collect();
    schede.sort_by(|a, b| a.persona.nome.cmp(&b.persona.nome));
    Ok(Json(schede))
}

async fn esigi_elemento(tx: &mut Transaction<'static, Postgres>, id: Uuid, collezione: &str, campo: &str, cosa: &str) -> Esito<()> {
    let c: Option<String> = sqlx::query_scalar("select collezione from elemento where id = $1").bind(id).fetch_optional(&mut **tx).await?;
    if c.as_deref() != Some(collezione) {
        return Err(Errore::campo(campo, format!("{cosa} non c'è")));
    }
    Ok(())
}

/// Una scheda nuova, in bozza, per una persona in un esercizio, col suo valutatore.
#[utoipa::path(post, path = "/api/valutazione/schede", tag = "valutazione", operation_id = "valutazioneSchedaCrea", request_body = NuovaScheda,
    responses((status = 200, body = SchedaDiValutazione), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn crea(State(stato): State<Stato>, chi: Chi, Corpo(n): Corpo<NuovaScheda>) -> Esito<Json<SchedaDiValutazione>> {
    chi.ruolo.esigi(Azione::Creare, RISORSA, ETICHETTA)?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    modello_di(lavoro.tx(), &n.modello).await?;
    esigi_elemento(lavoro.tx(), n.esercizio, "esercizi", "esercizio", "L'esercizio").await?;
    esigi_elemento(lavoro.tx(), n.persona, "persone", "persona", "La persona").await?;
    esigi_elemento(lavoro.tx(), n.valutatore, "persone", "valutatore", "Il valutatore").await?;
    if n.persona == n.valutatore {
        return Err(Errore::campo("valutatore", "Il valutatore è un'altra persona"));
    }
    Calendario::default().esigi_risorsa(lavoro.tx(), RISORSA, ETICHETTA, n.esercizio).await?;
    Persone::esigi_su_risorsa(lavoro.tx(), &chi, n.esercizio, RISORSA, ETICHETTA, Azione::Creare).await?;
    let doppia: Option<Uuid> = sqlx::query_scalar("select id from scheda where modello = $1 and esercizio = $2 and persona = $3")
        .bind(&n.modello)
        .bind(n.esercizio)
        .bind(n.persona)
        .fetch_optional(&mut **lavoro.tx())
        .await?;
    if doppia.is_some() {
        return Err(Errore::regola("valutazione.doppia", "La persona ha già una scheda di questo modello nell'esercizio"));
    }
    let id = Uuid::new_v4();
    sqlx::query("insert into scheda (id, modello, esercizio, persona, valutatore) values ($1, $2, $3, $4, $5)")
        .bind(id)
        .bind(&n.modello)
        .bind(n.esercizio)
        .bind(n.persona)
        .bind(n.valutatore)
        .execute(&mut **lavoro.tx())
        .await?;
    registra(&mut lavoro, id, None).await?;
    lavoro.chiudi().await?;
    leggi_scheda(&stato, &chi, id, None).await.map(Json)
}

/// La scheda come la storia la tiene: i campi, gli obiettivi e le voci.
async fn foto(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<Option<Value>> {
    Ok(sqlx::query_scalar(
        "select jsonb_build_object('modello', s.modello, 'esercizio', s.esercizio, 'persona', s.persona, 'valutatore', s.valutatore,
                'stato', s.stato, 'punteggio', s.punteggio, 'nota', s.nota, 'commento', s.commento, 'motivo', s.motivo,
                'obiettivi', coalesce((select jsonb_agg(jsonb_build_object('nodo', o.nodo, 'peso', o.peso, 'raggiungimento', o.raggiungimento) order by o.ordine)
                                         from scheda_obiettivo o where o.scheda = s.id), '[]'::jsonb),
                'voci', coalesce((select jsonb_agg(jsonb_build_object('codice', v.codice, 'punteggio', v.punteggio, 'nota', v.nota) order by v.codice)
                                    from scheda_voce v where v.scheda = s.id), '[]'::jsonb))
           from scheda s where s.id = $1",
    )
    .bind(id)
    .fetch_optional(&mut **tx)
    .await?)
}

async fn registra(lavoro: &mut Lavoro<'_>, id: Uuid, prima: Option<Value>) -> Esito<()> {
    let dopo = foto(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("scheda", &id.to_string(), prima.as_ref(), dopo.as_ref()).await
}

/// Una scheda intera, col conto; con `lingua`, le etichette del modello e i titoli dei nodi in quella lingua.
#[utoipa::path(get, path = "/api/valutazione/schede/{id}", tag = "valutazione", operation_id = "valutazioneScheda",
    params(("id" = Uuid, Path), LinguaChiesta),
    responses((status = 200, body = SchedaDiValutazione), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail)))]
async fn leggi(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Query(l): Query<LinguaChiesta>) -> Esito<Json<SchedaDiValutazione>> {
    leggi_scheda(&stato, &chi, id, l.lingua.as_deref()).await.map(Json)
}

async fn leggi_scheda(stato: &Stato, chi: &Chi, id: Uuid, lingua: Option<&str>) -> Esito<SchedaDiValutazione> {
    let modello_dati = stato.modello().await?;
    let lingua_etichette = lingua_del_modello(&modello_dati, lingua)?;
    let lingua_dati = ordito_dati::traduzioni::lingua_chiesta(&modello_dati, lingua)?;
    let mut db = stato.db.acquire().await?;
    let r = riga(&mut db, id, false).await?;
    let ruoli = ruoli(&mut db, chi, r.persona, r.valutatore).await?;
    if !(chi.ruolo.puo(Azione::Leggere, RISORSA) || ruoli.valutato || ruoli.valutatore) {
        return Err(Errore::Vietato("Questa scheda non è tua".into()));
    }
    let stato_scheda = StatoDellaScheda::da(&r.stato);
    let modello = modello_di(&mut db, &r.modello).await?.nella_lingua(lingua_etichette.as_deref());

    // Gli obiettivi: i nodi coi titoli (dai loro alberi) e il raggiungimento, fissato o di adesso.
    let assegnati: Vec<(Uuid, Uuid, f64, Option<f64>)> = sqlx::query_as(
        "select o.nodo, n.albero, o.peso::float8, o.raggiungimento::float8 from scheda_obiettivo o join albero_nodo n on n.id = o.nodo
          where o.scheda = $1 order by o.ordine",
    )
    .bind(id)
    .fetch_all(&mut *db)
    .await?;
    let fissati = matches!(stato_scheda, StatoDellaScheda::Valutata | StatoDellaScheda::Chiusa);
    let mut nodi = HashMap::new();
    let mut adesso: HashMap<Uuid, Option<f64>> = HashMap::new();
    for albero in assegnati.iter().map(|o| o.1).collect::<HashSet<_>>() {
        for n in ordito_albero::nodi_coi_titoli(&mut db, &modello_dati, None, albero, lingua_dati.as_deref()).await? {
            nodi.insert(n.id, n);
        }
        if !fissati {
            for v in ordito_piano::raggiungimento_dell_albero(&mut db, albero).await?.nodi {
                adesso.insert(v.nodo, v.effettivo);
            }
        }
    }
    let obiettivi: Vec<ObiettivoDellaScheda> = assegnati
        .into_iter()
        .map(|(nodo, albero, peso, fissato)| {
            let n = nodi.get(&nodo);
            ObiettivoDellaScheda {
                nodo,
                albero,
                codice: n.map(|n| n.codice.clone()).unwrap_or_default(),
                posizione: n.map(|n| n.posizione.clone()).unwrap_or_default(),
                titolo: n.and_then(|n| n.titolo.clone()),
                chiuso: n.is_some_and(|n| n.chiuso_il.is_some()),
                peso,
                raggiungimento: if fissati { fissato } else { adesso.get(&nodo).copied().flatten() },
            }
        })
        .collect();

    let dati: Vec<(String, f64, Option<String>)> =
        sqlx::query_as("select codice, punteggio::float8, nota from scheda_voce where scheda = $1").bind(id).fetch_all(&mut *db).await?;
    let dati: HashMap<String, (f64, Option<String>)> = dati.into_iter().map(|(c, p, n)| (c, (p, n))).collect();
    let voci: Vec<VoceDellaScheda> = modello
        .parte(TipoDiParte::Comportamenti)
        .map(|p| {
            p.voci
                .iter()
                .map(|v| VoceDellaScheda { codice: v.codice.clone(), punteggio: dati.get(&v.codice).map(|d| d.0), nota: dati.get(&v.codice).and_then(|d| d.1.clone()) })
                .collect()
        })
        .unwrap_or_default();
    let punteggi: HashMap<String, f64> = dati.iter().map(|(c, (p, _))| (c.clone(), *p)).collect();
    let (parti, totale) = conta(&modello, &obiettivi.iter().map(|o| (o.peso, o.raggiungimento)).collect::<Vec<_>>(), &punteggi);
    let nomi = nomi_delle_persone(&mut db, &[r.persona, r.valutatore]).await?;
    let persona = |id: Uuid| PersonaDellaScheda { id, nome: nomi.get(&id).cloned().unwrap_or_default() };
    Ok(SchedaDiValutazione {
        id,
        esercizio: r.esercizio,
        persona: persona(r.persona),
        valutatore: persona(r.valutatore),
        stato: stato_scheda,
        obiettivi,
        voci,
        parti: modello.parti.iter().zip(parti).map(|(p, x)| ParteNelConto { tipo: p.tipo, peso: p.peso, punteggio: x }).collect(),
        punteggio: if fissati { r.punteggio } else { totale },
        provvisorio: !fissati,
        nota: r.nota,
        commento: r.commento,
        motivo: r.motivo,
        puoi: azioni(&ruoli, stato_scheda),
        modello,
    })
}

/// La scheda bloccata e i ruoli di chi agisce; `Vietato` se non può `vuole`.
async fn per_agire(lavoro: &mut Lavoro<'_>, chi: &Chi, id: Uuid, vuole: impl Fn(&AzioniPossibili) -> bool, cosa: &str) -> Esito<(RigaScheda, Ruoli)> {
    let r = riga(lavoro.tx(), id, true).await?;
    let ruoli = ruoli(lavoro.tx(), chi, r.persona, r.valutatore).await?;
    let stato = StatoDellaScheda::da(&r.stato);
    if !vuole(&azioni(&ruoli, stato)) {
        // Chi può agire ma non in questo stato ha un 422 col perché; chi non può, un 403.
        let in_altro_stato = [StatoDellaScheda::Bozza, StatoDellaScheda::Assegnata, StatoDellaScheda::Valutata].into_iter().any(|s| vuole(&azioni(&ruoli, s)));
        return Err(if in_altro_stato {
            Errore::regola("valutazione.stato", format!("La scheda è «{}»: adesso non si può {cosa}", stato.nome()))
        } else {
            Errore::Vietato(format!("Non puoi {cosa} in questa scheda"))
        });
    }
    Ok((r, ruoli))
}

/// Gli obiettivi della scheda, coi pesi, tutti insieme (in bozza): nodi aperti che portano indicatori, del piano
/// dell'esercizio della scheda.
#[utoipa::path(put, path = "/api/valutazione/schede/{id}/obiettivi", tag = "valutazione", operation_id = "valutazioneObiettivi",
    params(("id" = Uuid, Path)), request_body = Vec<ObiettivoAssegnato>,
    responses((status = 200, body = SchedaDiValutazione), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn scrivi_obiettivi(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(oo): Corpo<Vec<ObiettivoAssegnato>>) -> Esito<Json<SchedaDiValutazione>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let (r, ruoli) = per_agire(&mut lavoro, &chi, id, |a| a.obiettivi, "scegliere gli obiettivi").await?;
    esigi_quando(lavoro.tx(), &chi, r.esercizio, !ruoli.valutatore).await?;
    let modello = modello_di(lavoro.tx(), &r.modello).await?;
    if !oo.is_empty() && modello.parte(TipoDiParte::Obiettivi).is_none() {
        return Err(Errore::campo("obiettivi", format!("«{}» non ha la parte degli obiettivi", modello.etichetta)));
    }
    let mut visti = HashSet::new();
    for (i, o) in oo.iter().enumerate() {
        let campo = |nome: &str| format!("[{i}].{nome}");
        if !(o.peso.is_finite() && o.peso > 0.0) {
            return Err(Errore::campo(&campo("peso"), "Il peso è più di zero"));
        }
        if !visti.insert(o.nodo) {
            return Err(Errore::campo(&campo("nodo"), "Il nodo è ripetuto"));
        }
        let n = ordito_albero::nodo_di_esercizio(lavoro.tx(), o.nodo).await?.ok_or_else(|| Errore::campo(&campo("nodo"), "Il nodo non c'è"))?;
        if n.esercizio != r.esercizio {
            return Err(Errore::regola("valutazione.obiettivo", format!("Il nodo {} è di un altro esercizio", n.codice)));
        }
        if n.chiuso {
            return Err(Errore::regola("valutazione.obiettivo", format!("Il nodo {} è chiuso", n.codice)));
        }
        if !n.tipo.is_some_and(|t| t.indicatori) {
            return Err(Errore::regola("valutazione.obiettivo", format!("Il nodo {} non porta indicatori: non è un obiettivo", n.codice)));
        }
    }
    let prima = foto(lavoro.tx(), id).await?;
    sqlx::query("delete from scheda_obiettivo where scheda = $1").bind(id).execute(&mut **lavoro.tx()).await?;
    for (i, o) in oo.iter().enumerate() {
        sqlx::query("insert into scheda_obiettivo (scheda, nodo, peso, ordine) values ($1, $2, $3, $4)")
            .bind(id)
            .bind(o.nodo)
            .bind(o.peso)
            .bind(i as i32 + 1)
            .execute(&mut **lavoro.tx())
            .await?;
    }
    registra(&mut lavoro, id, prima).await?;
    lavoro.chiudi().await?;
    leggi_scheda(&stato, &chi, id, None).await.map(Json)
}

/// I punteggi delle voci (il valutatore, a scheda assegnata): quelli dati si scrivono, gli altri restano; un punteggio
/// vuoto si toglie.
#[utoipa::path(put, path = "/api/valutazione/schede/{id}/voci", tag = "valutazione", operation_id = "valutazioneVoci",
    params(("id" = Uuid, Path)), request_body = Vec<PunteggioDellaVoce>,
    responses((status = 200, body = SchedaDiValutazione), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn scrivi_voci(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(vv): Corpo<Vec<PunteggioDellaVoce>>) -> Esito<Json<SchedaDiValutazione>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let (r, _) = per_agire(&mut lavoro, &chi, id, |a| a.voci, "dare i punteggi").await?;
    esigi_quando(lavoro.tx(), &chi, r.esercizio, false).await?;
    let modello = modello_di(lavoro.tx(), &r.modello).await?;
    let parte = modello.parte(TipoDiParte::Comportamenti).ok_or_else(|| Errore::campo("voci", format!("«{}» non ha voci", modello.etichetta)))?;
    let scala = parte.scala.unwrap_or(ScalaDeiPunteggi { min: 0.0, max: 100.0 });
    for (i, v) in vv.iter().enumerate() {
        if !parte.voci.iter().any(|x| x.codice == v.codice) {
            return Err(Errore::campo(&format!("[{i}].codice"), format!("La voce {} non c'è nel modello", v.codice)));
        }
        if let Some(p) = v.punteggio
            && !(p.is_finite() && (scala.min..=scala.max).contains(&p))
        {
            return Err(Errore::campo(&format!("[{i}].punteggio"), format!("Il punteggio va da {} a {}", scala.min, scala.max)));
        }
    }
    let prima = foto(lavoro.tx(), id).await?;
    for v in &vv {
        let nota = v.nota.as_deref().map(str::trim).filter(|s| !s.is_empty());
        match v.punteggio {
            Some(p) => {
                sqlx::query(
                    "insert into scheda_voce (scheda, codice, punteggio, nota) values ($1, $2, $3, $4)
                     on conflict (scheda, codice) do update set punteggio = excluded.punteggio, nota = excluded.nota",
                )
                .bind(id)
                .bind(&v.codice)
                .bind(p)
                .bind(nota)
                .execute(&mut **lavoro.tx())
                .await?;
            }
            None => {
                sqlx::query("delete from scheda_voce where scheda = $1 and codice = $2").bind(id).bind(&v.codice).execute(&mut **lavoro.tx()).await?;
            }
        }
    }
    registra(&mut lavoro, id, prima).await?;
    lavoro.chiudi().await?;
    leggi_scheda(&stato, &chi, id, None).await.map(Json)
}

/// Assegna la scheda (da bozza): con la parte degli obiettivi, ne vuole almeno uno.
#[utoipa::path(post, path = "/api/valutazione/schede/{id}/assegna", tag = "valutazione", operation_id = "valutazioneAssegna",
    params(("id" = Uuid, Path)), request_body = CorpoDellaTransizione,
    responses((status = 200, body = SchedaDiValutazione), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn assegna(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(c): Corpo<CorpoDellaTransizione>) -> Esito<Json<SchedaDiValutazione>> {
    transizione(&stato, &chi, id, AzioneSullaScheda::Assegna, c).await
}

/// Valuta la scheda (il valutatore, da assegnata): fissa i raggiungimenti e il punteggio; la nota è sua.
#[utoipa::path(post, path = "/api/valutazione/schede/{id}/valuta", tag = "valutazione", operation_id = "valutazioneValuta",
    params(("id" = Uuid, Path)), request_body = CorpoDellaTransizione,
    responses((status = 200, body = SchedaDiValutazione), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn valuta_scheda(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(c): Corpo<CorpoDellaTransizione>) -> Esito<Json<SchedaDiValutazione>> {
    transizione(&stato, &chi, id, AzioneSullaScheda::Valuta, c).await
}

/// Riapre la scheda valutata, col motivo: torna assegnata, i raggiungimenti non sono più fissati.
#[utoipa::path(post, path = "/api/valutazione/schede/{id}/riapri", tag = "valutazione", operation_id = "valutazioneRiapri",
    params(("id" = Uuid, Path)), request_body = CorpoDellaTransizione,
    responses((status = 200, body = SchedaDiValutazione), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn riapri(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(c): Corpo<CorpoDellaTransizione>) -> Esito<Json<SchedaDiValutazione>> {
    transizione(&stato, &chi, id, AzioneSullaScheda::Riapri, c).await
}

/// La presa visione del valutato, col suo commento: la scheda valutata si chiude.
#[utoipa::path(post, path = "/api/valutazione/schede/{id}/chiudi", tag = "valutazione", operation_id = "valutazioneChiudi",
    params(("id" = Uuid, Path)), request_body = CorpoDellaTransizione,
    responses((status = 200, body = SchedaDiValutazione), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn chiudi(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(c): Corpo<CorpoDellaTransizione>) -> Esito<Json<SchedaDiValutazione>> {
    transizione(&stato, &chi, id, AzioneSullaScheda::Chiudi, c).await
}

/// Una transizione della scheda, per tutte e quattro.
async fn transizione(stato: &Stato, chi: &Chi, id: Uuid, azione: AzioneSullaScheda, c: CorpoDellaTransizione) -> Esito<Json<SchedaDiValutazione>> {
    let testo = |s: &Option<String>| s.as_deref().map(str::trim).filter(|s| !s.is_empty()).map(str::to_owned);
    let (motivo, nota, commento) = (testo(&c.motivo), testo(&c.nota), testo(&c.commento));
    let mut lavoro = Lavoro::apri(stato, chi, Motivo::Modifica, None).await?;
    let (r, ruoli) = match azione {
        AzioneSullaScheda::Assegna => per_agire(&mut lavoro, chi, id, |a| a.assegna, "assegnare la scheda").await?,
        AzioneSullaScheda::Valuta => per_agire(&mut lavoro, chi, id, |a| a.valuta, "valutare").await?,
        AzioneSullaScheda::Riapri => per_agire(&mut lavoro, chi, id, |a| a.riapri, "riaprire la scheda").await?,
        AzioneSullaScheda::Chiudi => per_agire(&mut lavoro, chi, id, |a| a.chiudi, "prendere visione").await?,
    };
    let da = StatoDellaScheda::da(&r.stato);
    let a = transita(azione, da, motivo.as_deref())?;
    // La presa visione non aspetta una fase: è del valutato, a valutazione fatta.
    if azione != AzioneSullaScheda::Chiudi {
        esigi_quando(lavoro.tx(), chi, r.esercizio, !ruoli.valutatore && !ruoli.amministratore && azione != AzioneSullaScheda::Valuta).await?;
    }
    let modello = modello_di(lavoro.tx(), &r.modello).await?;
    let prima = foto(lavoro.tx(), id).await?;
    match azione {
        AzioneSullaScheda::Assegna => {
            let quanti: i64 = sqlx::query_scalar("select count(*) from scheda_obiettivo where scheda = $1").bind(id).fetch_one(&mut **lavoro.tx()).await?;
            if modello.parte(TipoDiParte::Obiettivi).is_some_and(|p| p.peso > 0.0) && quanti == 0 {
                return Err(Errore::regola("valutazione.obiettivi", "Prima di assegnare la scheda, almeno un obiettivo"));
            }
            sqlx::query("update scheda set stato = $2 where id = $1").bind(id).bind(a.nome()).execute(&mut **lavoro.tx()).await?;
        }
        AzioneSullaScheda::Valuta => {
            let punteggio = valuta(&mut lavoro, &modello, id).await?;
            sqlx::query("update scheda set stato = $2, punteggio = $3, nota = $4 where id = $1")
                .bind(id)
                .bind(a.nome())
                .bind(punteggio)
                .bind(&nota)
                .execute(&mut **lavoro.tx())
                .await?;
        }
        AzioneSullaScheda::Riapri => {
            sqlx::query("update scheda_obiettivo set raggiungimento = null where scheda = $1").bind(id).execute(&mut **lavoro.tx()).await?;
            sqlx::query("update scheda set stato = $2, punteggio = null, motivo = $3 where id = $1")
                .bind(id)
                .bind(a.nome())
                .bind(&motivo)
                .execute(&mut **lavoro.tx())
                .await?;
        }
        AzioneSullaScheda::Chiudi => {
            sqlx::query("update scheda set stato = $2, commento = $3 where id = $1").bind(id).bind(a.nome()).bind(&commento).execute(&mut **lavoro.tx()).await?;
        }
    }
    registra(&mut lavoro, id, prima).await?;
    lavoro.chiudi().await?;
    leggi_scheda(stato, chi, id, None).await.map(Json)
}

/// La valutazione: il raggiungimento di ogni obiettivo si fissa nella scheda; tutto deve esserci (le voci e i
/// raggiungimenti), se no 422 col primo che manca. Il punteggio.
async fn valuta(lavoro: &mut Lavoro<'_>, modello: &ModelloDiScheda, id: Uuid) -> Esito<f64> {
    let assegnati: Vec<(Uuid, Uuid, String, f64)> = sqlx::query_as(
        "select o.nodo, n.albero, n.codice, o.peso::float8 from scheda_obiettivo o join albero_nodo n on n.id = o.nodo where o.scheda = $1 order by o.ordine",
    )
    .bind(id)
    .fetch_all(&mut **lavoro.tx())
    .await?;
    let mut adesso: HashMap<Uuid, Option<f64>> = HashMap::new();
    for albero in assegnati.iter().map(|o| o.1).collect::<HashSet<_>>() {
        for v in ordito_piano::raggiungimento_dell_albero(lavoro.tx(), albero).await?.nodi {
            adesso.insert(v.nodo, v.effettivo);
        }
    }
    let mut obiettivi = Vec::new();
    for (nodo, _, codice, peso) in &assegnati {
        let r = adesso.get(nodo).copied().flatten().ok_or_else(|| Errore::regola("valutazione.raggiungimento", format!("L'obiettivo {codice} non ha ancora un raggiungimento")))?;
        sqlx::query("update scheda_obiettivo set raggiungimento = $3 where scheda = $1 and nodo = $2").bind(id).bind(nodo).bind(r).execute(&mut **lavoro.tx()).await?;
        obiettivi.push((*peso, Some(r)));
    }
    let voci: Vec<(String, f64)> = sqlx::query_as("select codice, punteggio::float8 from scheda_voce where scheda = $1").bind(id).fetch_all(&mut **lavoro.tx()).await?;
    let voci: HashMap<String, f64> = voci.into_iter().collect();
    if let Some(v) = modello.parte(TipoDiParte::Comportamenti).and_then(|p| p.voci.iter().find(|v| !voci.contains_key(&v.codice))) {
        return Err(Errore::regola("valutazione.voci", format!("Manca il punteggio di «{}»", v.etichetta)));
    }
    conta(modello, &obiettivi, &voci).1.ok_or_else(|| Errore::regola("valutazione.conto", "La scheda non è completa: manca qualcosa per il punteggio"))
}

// ---------------------------------------------------------------------------------------------------------------
// Le regole sugli elementi
// ---------------------------------------------------------------------------------------------------------------

/// Le regole della valutazione sugli elementi del motore: una persona o un esercizio che una scheda cita non si
/// eliminano (409, col perché).
pub struct RegoleValutazione;

impl Regole for RegoleValutazione {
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
            if !matches!(c.nome.as_str(), "persone" | "esercizi") {
                return Ok(());
            }
            let quante: i64 = sqlx::query_scalar("select count(*) from scheda where persona = $1 or valutatore = $1 or esercizio = $1").bind(id).fetch_one(&mut *db).await?;
            if quante > 0 {
                return Err(Errore::Conflitto(format!(
                    "«{}» compare in {quante} schede di valutazione: non si elimina",
                    c.singolare.as_deref().unwrap_or(&c.etichetta)
                )));
            }
            Ok(())
        })
    }
}

/// Il JSON di un modello d'esempio, per le prove.
#[doc(hidden)]
pub fn modello_di_prova() -> Value {
    json!({ "nome": "dirigenti", "etichetta": "Scheda dei dirigenti", "parti": [
        { "tipo": "obiettivi", "etichetta": "Obiettivi", "peso": 60 },
        { "tipo": "comportamenti", "etichetta": "Comportamenti", "peso": 40, "scala": { "min": 1, "max": 5 }, "voci": [
            { "codice": "C1", "etichetta": "Guida del gruppo" }, { "codice": "C2", "etichetta": "Cura dei risultati" } ] } ] })
}

#[cfg(test)]
mod prove {
    use super::*;

    fn modello() -> ModelloDiScheda {
        serde_json::from_value(modello_di_prova()).unwrap()
    }

    #[test]
    fn il_modello_si_controlla() {
        assert!(esigi_modello(&modello()).is_ok());
        let mut m = modello();
        m.parti[0].peso = 50.0;
        assert!(esigi_modello(&m).is_err(), "i pesi fanno 90");
        let mut m = modello();
        m.parti[1].scala = Some(ScalaDeiPunteggi { min: 5.0, max: 1.0 });
        assert!(esigi_modello(&m).is_err(), "la scala al contrario");
        let mut m = modello();
        m.parti[1].voci[1].codice = "C1".into();
        assert!(esigi_modello(&m).is_err(), "il codice ripetuto");
        let mut m = modello();
        m.parti[1].tipo = TipoDiParte::Obiettivi;
        assert!(esigi_modello(&m).is_err(), "due parti degli obiettivi");
    }

    #[test]
    fn il_conto_della_scheda() {
        let m = modello();
        let voci = HashMap::from([("C1".to_owned(), 5.0), ("C2".to_owned(), 3.0)]);
        // Obiettivi: (80·1 + 50·3) / 4 = 57,5; comportamenti: (100 + 50) / 2 = 75; totale 0,6·57,5 + 0,4·75 = 64,5.
        let (parti, totale) = conta(&m, &[(1.0, Some(80.0)), (3.0, Some(50.0))], &voci);
        assert_eq!((parti, totale), (vec![Some(57.5), Some(75.0)], Some(64.5)));
        // Un obiettivo senza raggiungimento o una voce senza punteggio: niente totale.
        assert_eq!(conta(&m, &[(1.0, None)], &voci).1, None);
        assert_eq!(conta(&m, &[(1.0, Some(80.0))], &HashMap::from([("C1".to_owned(), 5.0)])).1, None);
    }

    #[test]
    fn le_transizioni_della_scheda() {
        use AzioneSullaScheda as A;
        use StatoDellaScheda as S;
        assert_eq!(transita(A::Assegna, S::Bozza, None).unwrap(), S::Assegnata);
        assert_eq!(transita(A::Valuta, S::Assegnata, None).unwrap(), S::Valutata);
        assert!(transita(A::Riapri, S::Valutata, Some("  ")).is_err(), "senza motivo");
        assert_eq!(transita(A::Riapri, S::Valutata, Some("Un consuntivo corretto")).unwrap(), S::Assegnata);
        assert_eq!(transita(A::Chiudi, S::Valutata, None).unwrap(), S::Chiusa);
        assert!(transita(A::Valuta, S::Bozza, None).is_err());
        assert!(transita(A::Assegna, S::Chiusa, None).is_err());
    }
}
