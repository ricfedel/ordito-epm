//! Il registro dei rischi di EPM (R8, `PIANO.md` §9).
//!
//! - **La matrice** viene dal pacchetto (`rischi.json`, allineata a ogni avvio): la scala della probabilità e quella
//!   dell'impatto (i livelli in ordine, il valore è la posizione da 1), le soglie dei livelli sul prodotto P×I (la
//!   prima da 1) e le categorie. Una matrice nuova non toglie valori o categorie che un rischio usa (409).
//! - **Il rischio** sta su un nodo aperto di un albero (un obiettivo del piano, una struttura dell'organigramma) ed è
//!   del suo esercizio; ha un codice per esercizio (`R-001`), il titolo, la categoria, la valutazione **inerente** e
//!   un responsabile (una persona). **Il riesame** dà la valutazione **residua**, con la nota, e la sua serie resta; il
//!   livello **attuale** è quello residuo, o l'inerente finché non c'è un riesame. Si chiude e si riapre col motivo.
//! - **Le misure** di trattamento: la descrizione, il responsabile, la scadenza, lo stato (da fare, in corso, fatta,
//!   annullata). Una misura non fatta né annullata oltre la scadenza è **scaduta**.
//! - **La mappa**: i rischi aperti per cella P×I e per livello, inerenti e attuali, e le misure scadute.
//! - **Chi**: la risorsa `_rischi` dei ruoli. Leggere li dà tutti; senza, ciascuno vede quelli di cui è responsabile, o
//!   di cui è responsabile di una misura. Creare li crea; modificare li cambia, li riesamina, li chiude e ne gestisce
//!   le misure, e così il responsabile del rischio. Il responsabile di una misura ne cambia lo stato. Chi agisce per il
//!   ruolo passa anche dal profilo dell'esercizio.
//! - **Quando**: le scritture passano dal calendario (le fasi che aprono `_rischi`; se nessuna la elenca, sempre).
//! - **La storia**: ogni scrittura è un `Lavoro`; il rischio intero, con le misure, è la risorsa `rischio`.

use std::collections::{BTreeMap, HashMap, HashSet};

use axum::Json;
use axum::extract::{Path, Query, State};
use chrono::{DateTime, NaiveDate, Utc};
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
pub const RISORSA: &str = "_rischi";
pub const ETICHETTA: &str = "Rischi";

pub fn migrazioni(schema: &'static str) -> Migrator {
    ordito_base::avvio::migrazioni_del_prodotto(sqlx::migrate!("./migrations"), schema, "rischi")
}

pub fn rotte() -> OpenApiRouter<Stato> {
    OpenApiRouter::new()
        .routes(routes!(leggi_matrice, scrivi_matrice))
        .routes(routes!(elenco, crea))
        .routes(routes!(mappa))
        .routes(routes!(leggi, modifica))
        .routes(routes!(riesame))
        .routes(routes!(chiudi))
        .routes(routes!(riapri))
        .routes(routes!(nuova_misura))
        .routes(routes!(modifica_misura))
}

// ---------------------------------------------------------------------------------------------------------------
// Il contratto
// ---------------------------------------------------------------------------------------------------------------

/// La matrice dei rischi.
#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct MatriceDeiRischi {
    /// I livelli della probabilità, dal più basso: il valore è la posizione, da 1.
    pub probabilita: Vec<LivelloDellaScala>,
    /// I livelli dell'impatto, dal più basso.
    pub impatto: Vec<LivelloDellaScala>,
    /// Le soglie dei livelli di rischio sul prodotto P×I, in ordine: la prima da 1.
    pub soglie: Vec<SogliaDiRischio>,
    #[serde(default)]
    pub categorie: Vec<CategoriaDiRischio>,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct LivelloDellaScala {
    pub etichetta: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub descrizione: Option<String>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub traduzioni: BTreeMap<String, String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SogliaDiRischio {
    pub nome: String,
    pub etichetta: String,
    /// Il prodotto P×I da cui comincia.
    pub da: u32,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub traduzioni: BTreeMap<String, String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CategoriaDiRischio {
    pub codice: String,
    pub etichetta: String,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub traduzioni: BTreeMap<String, String>,
}

/// Una valutazione: probabilità, impatto, il loro prodotto e il livello.
#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ValutazioneDelRischio {
    pub probabilita: i32,
    pub impatto: i32,
    pub punteggio: i32,
    /// Il nome della soglia.
    pub livello: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum StatoDelRischio {
    Aperto,
    Chiuso,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum StatoDellaMisura {
    DaFare,
    InCorso,
    Fatta,
    Annullata,
}

impl StatoDellaMisura {
    fn da(s: &str) -> Self {
        match s {
            "in_corso" => Self::InCorso,
            "fatta" => Self::Fatta,
            "annullata" => Self::Annullata,
            _ => Self::DaFare,
        }
    }
    fn nome(self) -> &'static str {
        match self {
            Self::DaFare => "da_fare",
            Self::InCorso => "in_corso",
            Self::Fatta => "fatta",
            Self::Annullata => "annullata",
        }
    }
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PersonaDelRischio {
    pub id: Uuid,
    pub nome: String,
}

/// Il nodo di un rischio, come lo si mostra.
#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct NodoDelRischio {
    pub id: Uuid,
    pub albero: Uuid,
    pub codice: String,
    pub posizione: String,
    /// Chi legge il rischio vede il titolo del suo nodo.
    pub titolo: Option<String>,
}

/// Un rischio nell'elenco.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RischioInElenco {
    pub id: Uuid,
    pub codice: String,
    pub esercizio: Uuid,
    pub nodo: NodoDelRischio,
    pub titolo: String,
    pub categoria: Option<String>,
    pub inerente: ValutazioneDelRischio,
    pub residuo: Option<ValutazioneDelRischio>,
    pub stato: StatoDelRischio,
    pub responsabile: Option<PersonaDelRischio>,
    /// Le misure da fare o in corso, e quelle scadute fra queste.
    pub misure_aperte: i64,
    pub misure_scadute: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct MisuraDelRischio {
    pub id: Uuid,
    pub descrizione: String,
    pub responsabile: Option<PersonaDelRischio>,
    /// `AAAA-MM-GG`.
    pub scadenza: Option<String>,
    pub stato: StatoDellaMisura,
    pub fatta_il: Option<String>,
    pub scaduta: bool,
    /// Chi legge può cambiarne lo stato.
    pub puoi_aggiornare: bool,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RiesameDelRischio {
    #[serde(serialize_with = "ordito_base::tempo::istante")]
    #[schema(value_type = String)]
    pub quando: DateTime<Utc>,
    pub autore: String,
    pub valutazione: ValutazioneDelRischio,
    pub nota: Option<String>,
}

/// Che cosa può fare chi legge (fuori dal calendario, che decide alla scrittura).
#[derive(Debug, Default, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AzioniSulRischio {
    pub modificare: bool,
    pub riesame: bool,
    pub misure: bool,
    pub chiudi: bool,
    pub riapri: bool,
}

/// Un rischio intero.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RischioDelRegistro {
    pub id: Uuid,
    pub codice: String,
    pub esercizio: Uuid,
    pub nodo: NodoDelRischio,
    pub titolo: String,
    pub descrizione: Option<String>,
    pub categoria: Option<String>,
    pub inerente: ValutazioneDelRischio,
    pub residuo: Option<ValutazioneDelRischio>,
    pub stato: StatoDelRischio,
    pub motivo: Option<String>,
    pub responsabile: Option<PersonaDelRischio>,
    pub misure: Vec<MisuraDelRischio>,
    /// Dal più recente.
    pub riesami: Vec<RiesameDelRischio>,
    pub puoi: AzioniSulRischio,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct NuovoRischio {
    pub nodo: Uuid,
    pub titolo: String,
    pub descrizione: Option<String>,
    pub categoria: Option<String>,
    pub probabilita: i32,
    pub impatto: i32,
    pub responsabile: Option<Uuid>,
}

/// I campi da cambiare; un campo assente resta com'è, `null` lo vuota (dove si può).
#[derive(Debug, Default, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ModificaRischio {
    pub titolo: Option<String>,
    #[serde(default, with = "doppio")]
    #[schema(value_type = Option<String>)]
    pub descrizione: Option<Option<String>>,
    #[serde(default, with = "doppio")]
    #[schema(value_type = Option<String>)]
    pub categoria: Option<Option<String>>,
    pub probabilita: Option<i32>,
    pub impatto: Option<i32>,
    #[serde(default, with = "doppio")]
    #[schema(value_type = Option<Uuid>)]
    pub responsabile: Option<Option<Uuid>>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct RiesameNuovo {
    pub probabilita: i32,
    pub impatto: i32,
    pub nota: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct MotivoDelRischio {
    pub motivo: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct NuovaMisura {
    pub descrizione: String,
    pub responsabile: Option<Uuid>,
    /// `AAAA-MM-GG`.
    pub scadenza: Option<String>,
}

/// I campi della misura da cambiare; il responsabile della misura cambia solo lo stato.
#[derive(Debug, Default, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ModificaMisura {
    pub descrizione: Option<String>,
    #[serde(default, with = "doppio")]
    #[schema(value_type = Option<Uuid>)]
    pub responsabile: Option<Option<Uuid>>,
    #[serde(default, with = "doppio")]
    #[schema(value_type = Option<String>)]
    pub scadenza: Option<Option<String>>,
    pub stato: Option<StatoDellaMisura>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
#[serde(deny_unknown_fields)]
pub struct FiltroRischi {
    pub esercizio: Option<Uuid>,
    pub albero: Option<Uuid>,
    pub nodo: Option<Uuid>,
    /// Una delle lingue del modello dei dati, per i titoli dei nodi.
    pub lingua: Option<String>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
#[serde(deny_unknown_fields)]
pub struct FiltroMappa {
    pub esercizio: Uuid,
    pub albero: Option<Uuid>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CellaDellaMappa {
    pub probabilita: i32,
    pub impatto: i32,
    pub punteggio: i32,
    pub livello: String,
    pub inerenti: i64,
    pub attuali: i64,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ContoPerLivello {
    pub livello: String,
    pub inerenti: i64,
    pub attuali: i64,
}

/// La mappa dei rischi aperti di un esercizio (o di un albero).
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct MappaDeiRischi {
    /// Tutte le celle, per probabilità e impatto crescenti.
    pub celle: Vec<CellaDellaMappa>,
    /// Per soglia, nell'ordine della matrice.
    pub livelli: Vec<ContoPerLivello>,
    pub aperti: i64,
    pub chiusi: i64,
    pub misure_scadute: i64,
}

/// Un campo che distingue l'assente dal `null`.
mod doppio {
    use serde::{Deserialize, Deserializer};

    pub fn deserialize<'de, D: Deserializer<'de>, T: Deserialize<'de>>(d: D) -> Result<Option<Option<T>>, D::Error> {
        Option::<T>::deserialize(d).map(Some)
    }
}

// ---------------------------------------------------------------------------------------------------------------
// La matrice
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

/// I difetti di una matrice.
pub fn esigi_matrice(m: &MatriceDeiRischi) -> Esito<()> {
    for (nome, scala) in [("probabilita", &m.probabilita), ("impatto", &m.impatto)] {
        if !(2..=10).contains(&scala.len()) {
            return Err(Errore::campo(nome, "La scala ha da 2 a 10 livelli"));
        }
        for (i, l) in scala.iter().enumerate() {
            if l.etichetta.trim().is_empty() {
                return Err(Errore::campo(&format!("{nome}[{i}].etichetta"), "Manca l'etichetta"));
            }
            esigi_traduzioni(&format!("{nome}[{i}].traduzioni"), &l.traduzioni)?;
        }
    }
    let massimo = (m.probabilita.len() * m.impatto.len()) as u32;
    if m.soglie.first().is_none_or(|s| s.da != 1) {
        return Err(Errore::campo("soglie", "La prima soglia comincia da 1"));
    }
    let mut nomi = HashSet::new();
    for (i, s) in m.soglie.iter().enumerate() {
        let campo = |c: &str| format!("soglie[{i}].{c}");
        if !nome_semplice(&s.nome) || !nomi.insert(&s.nome) {
            return Err(Errore::campo(&campo("nome"), "Il nome è fatto di lettere minuscole, cifre e trattini bassi, e non si ripete"));
        }
        if s.etichetta.trim().is_empty() {
            return Err(Errore::campo(&campo("etichetta"), "Manca l'etichetta"));
        }
        if i > 0 && s.da <= m.soglie[i - 1].da {
            return Err(Errore::campo(&campo("da"), "Le soglie crescono"));
        }
        if s.da > massimo {
            return Err(Errore::campo(&campo("da"), format!("Il prodotto più alto è {massimo}")));
        }
        esigi_traduzioni(&campo("traduzioni"), &s.traduzioni)?;
    }
    let mut codici = HashSet::new();
    for (i, c) in m.categorie.iter().enumerate() {
        if !codice_valido(&c.codice) || !codici.insert(&c.codice) {
            return Err(Errore::campo(&format!("categorie[{i}].codice"), "Il codice è fatto di lettere, cifre, punti e trattini, e non si ripete"));
        }
        if c.etichetta.trim().is_empty() {
            return Err(Errore::campo(&format!("categorie[{i}].etichetta"), "Manca l'etichetta"));
        }
        esigi_traduzioni(&format!("categorie[{i}].traduzioni"), &c.traduzioni)?;
    }
    Ok(())
}

impl MatriceDeiRischi {
    /// Le etichette nella lingua `lingua`, dove la matrice le traduce.
    pub fn nella_lingua(mut self, lingua: Option<&str>) -> Self {
        let Some(l) = lingua else { return self };
        let metti = |e: &mut String, t: &BTreeMap<String, String>| {
            if let Some(x) = t.get(l) {
                *e = x.clone();
            }
        };
        for x in self.probabilita.iter_mut().chain(self.impatto.iter_mut()) {
            metti(&mut x.etichetta, &x.traduzioni);
        }
        for s in &mut self.soglie {
            metti(&mut s.etichetta, &s.traduzioni);
        }
        for c in &mut self.categorie {
            metti(&mut c.etichetta, &c.traduzioni);
        }
        self
    }

    /// Il livello di un prodotto P×I: l'ultima soglia che comincia non oltre.
    pub fn livello(&self, punteggio: i32) -> &str {
        self.soglie.iter().rev().find(|s| i64::from(s.da) <= i64::from(punteggio)).or(self.soglie.first()).map_or("", |s| s.nome.as_str())
    }

    /// La valutazione di probabilità e impatto.
    pub fn valuta(&self, probabilita: i32, impatto: i32) -> ValutazioneDelRischio {
        let punteggio = probabilita * impatto;
        ValutazioneDelRischio { probabilita, impatto, punteggio, livello: self.livello(punteggio).to_owned() }
    }

    fn esigi_valori(&self, probabilita: i32, impatto: i32) -> Esito<()> {
        if !(1..=self.probabilita.len() as i32).contains(&probabilita) {
            return Err(Errore::campo("probabilita", format!("La probabilità va da 1 a {}", self.probabilita.len())));
        }
        if !(1..=self.impatto.len() as i32).contains(&impatto) {
            return Err(Errore::campo("impatto", format!("L'impatto va da 1 a {}", self.impatto.len())));
        }
        Ok(())
    }

    fn esigi_categoria(&self, categoria: Option<&str>) -> Esito<()> {
        match categoria {
            Some(c) if !self.categorie.iter().any(|x| x.codice == c) => Err(Errore::campo("categoria", format!("La categoria {c} non c'è"))),
            _ => Ok(()),
        }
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

async fn matrice(db: &mut PgConnection) -> Esito<MatriceDeiRischi> {
    let d: Option<Value> = sqlx::query_scalar("select definizione from rischi_matrice where chiave = '*'").fetch_optional(&mut *db).await?;
    let d = d.ok_or_else(|| Errore::regola("rischi.matrice", "Manca la matrice dei rischi: la dà il pacchetto (rischi.json)"))?;
    serde_json::from_value(d).map_err(|e| Errore::Interno(e.into()))
}

/// La matrice dei rischi; con `lingua`, le etichette in quella lingua.
#[utoipa::path(get, path = "/api/rischi/matrice", tag = "rischi", operation_id = "rischiMatrice", params(LinguaChiesta),
    responses((status = 200, body = MatriceDeiRischi), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn leggi_matrice(State(stato): State<Stato>, _chi: Chi, Query(l): Query<LinguaChiesta>) -> Esito<Json<MatriceDeiRischi>> {
    let lingua = lingua_del_modello(&*stato.modello().await?, l.lingua.as_deref())?;
    let mut db = stato.db.acquire().await?;
    Ok(Json(matrice(&mut db).await?.nella_lingua(lingua.as_deref())))
}

/// Scrive la matrice dei rischi (gli amministratori).
#[utoipa::path(put, path = "/api/rischi/matrice", tag = "rischi", operation_id = "rischiMatriceScrivi", request_body = MatriceDeiRischi,
    responses((status = 200, body = MatriceDeiRischi), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail)))]
async fn scrivi_matrice(State(stato): State<Stato>, chi: Chi, Corpo(m): Corpo<MatriceDeiRischi>) -> Esito<Json<MatriceDeiRischi>> {
    chi.esigi_amministratore()?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    scrivi_matrice_in(&mut lavoro, &m).await?;
    lavoro.chiudi().await?;
    Ok(Json(m))
}

/// Scrive la matrice nel lavoro, dopo i controlli; `false` se c'era già uguale. Lo usa anche il pacchetto, a ogni avvio.
pub async fn scrivi_matrice_in(lavoro: &mut Lavoro<'_>, m: &MatriceDeiRischi) -> Esito<bool> {
    esigi_matrice(m)?;
    let definizione = serde_json::to_value(m).map_err(|e| Errore::Interno(e.into()))?;
    let prima: Option<Value> = sqlx::query_scalar("select definizione from rischi_matrice where chiave = '*' for update").fetch_optional(&mut **lavoro.tx()).await?;
    if prima.as_ref() == Some(&definizione) {
        return Ok(false);
    }
    let (p, i): (Option<i32>, Option<i32>) = sqlx::query_as(
        "select max(greatest(probabilita, coalesce(probabilita_residua, 0))), max(greatest(impatto, coalesce(impatto_residuo, 0))) from rischio",
    )
    .fetch_one(&mut **lavoro.tx())
    .await?;
    if p.is_some_and(|p| p > m.probabilita.len() as i32) || i.is_some_and(|i| i > m.impatto.len() as i32) {
        return Err(Errore::Conflitto("Ci sono rischi valutati oltre le scale nuove: la matrice non si accorcia".into()));
    }
    let usate: Vec<String> = sqlx::query_scalar("select distinct categoria from rischio where categoria is not null").fetch_all(&mut **lavoro.tx()).await?;
    if let Some(c) = usate.iter().find(|c| !m.categorie.iter().any(|x| &x.codice == *c)) {
        return Err(Errore::Conflitto(format!("La categoria {c} ha rischi: non si toglie")));
    }
    sqlx::query("insert into rischi_matrice (chiave, definizione) values ('*', $1) on conflict (chiave) do update set definizione = excluded.definizione")
        .bind(&definizione)
        .execute(&mut **lavoro.tx())
        .await?;
    lavoro.storia_risorsa("rischi_matrice", "*", prima.as_ref(), Some(&definizione)).await?;
    Ok(true)
}

// ---------------------------------------------------------------------------------------------------------------
// Chi è chi
// ---------------------------------------------------------------------------------------------------------------

/// Che cosa è chi rispetto al rischio.
struct Ruoli {
    /// Il ruolo dà `modificare` su `_rischi` (l'amministratore compreso).
    gestore: bool,
    /// È il responsabile del rischio.
    responsabile: bool,
    /// Le sue persone, per le misure.
    persone: Vec<Uuid>,
}

impl Ruoli {
    fn gestisce(&self) -> bool {
        self.gestore || self.responsabile
    }
}

async fn ruoli(db: &mut PgConnection, chi: &Chi, responsabile: Option<Uuid>) -> Esito<Ruoli> {
    let persone = ordito_ente::persone_dell_utente(db, chi).await?;
    Ok(Ruoli { gestore: chi.ruolo.puo(Azione::Modificare, RISORSA), responsabile: responsabile.is_some_and(|r| persone.contains(&r)), persone })
}

fn azioni(r: &Ruoli, stato: StatoDelRischio) -> AzioniSulRischio {
    let aperto = stato == StatoDelRischio::Aperto;
    AzioniSulRischio { modificare: r.gestisce() && aperto, riesame: r.gestisce() && aperto, misure: r.gestisce() && aperto, chiudi: r.gestisce() && aperto, riapri: r.gestisce() && !aperto }
}

/// Il calendario dell'esercizio; e, per chi agisce col ruolo e non come responsabile, il profilo.
async fn esigi_quando(tx: &mut Transaction<'static, Postgres>, chi: &Chi, esercizio: Uuid, per_ruolo: bool, azione: Azione) -> Esito<()> {
    Calendario::default().esigi_risorsa(tx, RISORSA, ETICHETTA, esercizio).await?;
    if per_ruolo {
        Persone::esigi_su_risorsa(tx, chi, esercizio, RISORSA, ETICHETTA, azione).await?;
    }
    Ok(())
}

async fn esigi_persona(tx: &mut Transaction<'static, Postgres>, id: Option<Uuid>, campo: &str) -> Esito<()> {
    let Some(id) = id else { return Ok(()) };
    let c: Option<String> = sqlx::query_scalar("select collezione from elemento where id = $1").bind(id).fetch_optional(&mut **tx).await?;
    if c.as_deref() != Some("persone") {
        return Err(Errore::campo(campo, "La persona non c'è"));
    }
    Ok(())
}

fn testo(s: Option<&str>) -> Option<String> {
    s.map(str::trim).filter(|s| !s.is_empty()).map(str::to_owned)
}

fn data(s: Option<&str>, campo: &str) -> Esito<Option<NaiveDate>> {
    match testo(s) {
        None => Ok(None),
        Some(s) => NaiveDate::parse_from_str(&s, "%Y-%m-%d").map(Some).map_err(|_| Errore::campo(campo, "La data si scrive AAAA-MM-GG")),
    }
}

// ---------------------------------------------------------------------------------------------------------------
// I rischi
// ---------------------------------------------------------------------------------------------------------------

#[derive(sqlx::FromRow)]
struct RigaRischio {
    id: Uuid,
    esercizio: Uuid,
    nodo: Uuid,
    albero: Uuid,
    numero: i32,
    titolo: String,
    descrizione: Option<String>,
    categoria: Option<String>,
    probabilita: i32,
    impatto: i32,
    probabilita_residua: Option<i32>,
    impatto_residuo: Option<i32>,
    responsabile: Option<Uuid>,
    stato: String,
    motivo: Option<String>,
}

/// Una valutazione come coppia: (probabilità, impatto).
pub type Coppia = (i32, i32);
/// Un rischio aperto nella mappa: (inerente, attuale).
pub type RischioNellaMappa = (Coppia, Coppia);
type RigaRiesame = (DateTime<Utc>, String, i32, i32, Option<String>);
type RigaMisuraDaCambiare = (Uuid, String, Option<Uuid>, Option<NaiveDate>, String);
type RigaDellaMappa = (i32, i32, Option<i32>, Option<i32>, String);

const RISCHIO: &str = "select r.id, r.esercizio, r.nodo, n.albero, r.numero, r.titolo, r.descrizione, r.categoria, r.probabilita, r.impatto,
                              r.probabilita_residua, r.impatto_residuo, r.responsabile, r.stato, r.motivo
                         from rischio r join albero_nodo n on n.id = r.nodo";

async fn riga(db: &mut PgConnection, id: Uuid, blocca: bool) -> Esito<RigaRischio> {
    let per = if blocca { " for update of r" } else { "" };
    sqlx::query_as(sqlx::AssertSqlSafe(format!("{RISCHIO} where r.id = $1{per}")))
        .bind(id)
        .fetch_optional(&mut *db)
        .await?
        .ok_or_else(|| Errore::NonTrovato("Il rischio non c'è".into()))
}

fn codice(numero: i32) -> String {
    format!("R-{numero:03}")
}

fn stato_del_rischio(s: &str) -> StatoDelRischio {
    if s == "chiuso" { StatoDelRischio::Chiuso } else { StatoDelRischio::Aperto }
}

/// I nodi dei rischi, coi titoli (nella lingua chiesta), per albero.
async fn nodi_dei_rischi(db: &mut PgConnection, modello: &Modello, alberi: impl IntoIterator<Item = Uuid>, lingua: Option<&str>) -> Esito<HashMap<Uuid, NodoDelRischio>> {
    let mut nodi = HashMap::new();
    for albero in alberi.into_iter().collect::<HashSet<_>>() {
        for n in ordito_albero::nodi_coi_titoli(&mut *db, modello, None, albero, lingua).await? {
            nodi.insert(n.id, NodoDelRischio { id: n.id, albero, codice: n.codice, posizione: n.posizione, titolo: n.titolo });
        }
    }
    Ok(nodi)
}

fn nodo_mostrato(nodi: &HashMap<Uuid, NodoDelRischio>, r: &RigaRischio) -> NodoDelRischio {
    nodi.get(&r.nodo).cloned().unwrap_or(NodoDelRischio { id: r.nodo, albero: r.albero, codice: String::new(), posizione: String::new(), titolo: None })
}

/// I rischi che chi legge vede: con `leggere` su `_rischi` tutti, se no quelli di cui è responsabile (del rischio o di
/// una sua misura). In ordine di codice.
#[utoipa::path(get, path = "/api/rischi", tag = "rischi", operation_id = "rischiElenco", params(FiltroRischi),
    responses((status = 200, body = Vec<RischioInElenco>), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn elenco(State(stato): State<Stato>, chi: Chi, Query(f): Query<FiltroRischi>) -> Esito<Json<Vec<RischioInElenco>>> {
    let modello = stato.modello().await?;
    let lingua = ordito_dati::traduzioni::lingua_chiesta(&modello, f.lingua.as_deref())?;
    let mut db = stato.db.acquire().await?;
    let m = matrice(&mut db).await?;
    let tutti = chi.ruolo.puo(Azione::Leggere, RISORSA);
    let mie = ordito_ente::persone_dell_utente(&mut db, &chi).await?;
    let righe: Vec<RigaRischio> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "{RISCHIO} where ($1::uuid is null or r.esercizio = $1) and ($2::uuid is null or n.albero = $2) and ($3::uuid is null or r.nodo = $3)
            and ($4 or r.responsabile = any($5) or exists (select 1 from rischio_misura x where x.rischio = r.id and x.responsabile = any($5)))
          order by r.esercizio, r.numero"
    )))
    .bind(f.esercizio)
    .bind(f.albero)
    .bind(f.nodo)
    .bind(tutti)
    .bind(&mie)
    .fetch_all(&mut *db)
    .await?;
    let ids: Vec<Uuid> = righe.iter().map(|r| r.id).collect();
    let conti: HashMap<Uuid, (i64, i64)> = sqlx::query_as::<_, (Uuid, i64, i64)>(
        "select rischio, count(*) filter (where stato in ('da_fare', 'in_corso')),
                count(*) filter (where stato in ('da_fare', 'in_corso') and scadenza < current_date)
           from rischio_misura where rischio = any($1) group by rischio",
    )
    .bind(&ids)
    .fetch_all(&mut *db)
    .await?
    .into_iter()
    .map(|(r, a, s)| (r, (a, s)))
    .collect();
    let persone: Vec<Uuid> = righe.iter().filter_map(|r| r.responsabile).collect();
    let nomi = ordito_ente::nomi_delle_persone(&mut db, &persone).await?;
    let nodi = nodi_dei_rischi(&mut db, &modello, righe.iter().map(|r| r.albero), lingua.as_deref()).await?;
    Ok(Json(
        righe
            .into_iter()
            .map(|r| {
                let (misure_aperte, misure_scadute) = conti.get(&r.id).copied().unwrap_or_default();
                RischioInElenco {
                    id: r.id,
                    codice: codice(r.numero),
                    esercizio: r.esercizio,
                    nodo: nodo_mostrato(&nodi, &r),
                    inerente: m.valuta(r.probabilita, r.impatto),
                    residuo: r.probabilita_residua.zip(r.impatto_residuo).map(|(p, i)| m.valuta(p, i)),
                    stato: stato_del_rischio(&r.stato),
                    responsabile: r.responsabile.map(|id| PersonaDelRischio { id, nome: nomi.get(&id).cloned().unwrap_or_default() }),
                    titolo: r.titolo,
                    categoria: r.categoria,
                    misure_aperte,
                    misure_scadute,
                }
            })
            .collect(),
    ))
}

/// Un rischio nuovo su un nodo aperto: dell'esercizio del nodo, col codice che segue.
#[utoipa::path(post, path = "/api/rischi", tag = "rischi", operation_id = "rischiCrea", request_body = NuovoRischio,
    responses((status = 200, body = RischioDelRegistro), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn crea(State(stato): State<Stato>, chi: Chi, Corpo(n): Corpo<NuovoRischio>) -> Esito<Json<RischioDelRegistro>> {
    chi.ruolo.esigi(Azione::Creare, RISORSA, ETICHETTA)?;
    let titolo = testo(Some(&n.titolo)).ok_or_else(|| Errore::campo("titolo", "Manca il titolo"))?;
    let categoria = testo(n.categoria.as_deref());
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let m = matrice(lavoro.tx()).await?;
    m.esigi_valori(n.probabilita, n.impatto)?;
    m.esigi_categoria(categoria.as_deref())?;
    esigi_persona(lavoro.tx(), n.responsabile, "responsabile").await?;
    sqlx::query("select 1 from albero_nodo where id = $1 for share").bind(n.nodo).execute(&mut **lavoro.tx()).await?;
    let nodo = ordito_albero::nodo_di_esercizio(lavoro.tx(), n.nodo).await?.ok_or_else(|| Errore::campo("nodo", "Il nodo non c'è"))?;
    if nodo.chiuso {
        return Err(Errore::regola("rischi.nodo", format!("Il nodo {} è chiuso: non prende rischi nuovi", nodo.codice)));
    }
    esigi_quando(lavoro.tx(), &chi, nodo.esercizio, true, Azione::Creare).await?;
    // I numeri per esercizio vanno in fila.
    sqlx::query("select pg_advisory_xact_lock(hashtextextended('epm.rischi:' || $1::text, 0))").bind(nodo.esercizio).execute(&mut **lavoro.tx()).await?;
    let numero: i32 = sqlx::query_scalar("select coalesce(max(numero), 0) + 1 from rischio where esercizio = $1").bind(nodo.esercizio).fetch_one(&mut **lavoro.tx()).await?;
    let id = Uuid::new_v4();
    sqlx::query(
        "insert into rischio (id, esercizio, nodo, numero, titolo, descrizione, categoria, probabilita, impatto, responsabile)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)",
    )
    .bind(id)
    .bind(nodo.esercizio)
    .bind(n.nodo)
    .bind(numero)
    .bind(&titolo)
    .bind(testo(n.descrizione.as_deref()))
    .bind(&categoria)
    .bind(n.probabilita)
    .bind(n.impatto)
    .bind(n.responsabile)
    .execute(&mut **lavoro.tx())
    .await?;
    registra(&mut lavoro, id, None).await?;
    lavoro.chiudi().await?;
    leggi_rischio(&stato, &chi, id, None).await.map(Json)
}

/// Il rischio come la storia lo tiene: i campi e le misure (i riesami hanno la loro tabella, e i residui sono qui).
async fn foto(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<Option<Value>> {
    Ok(sqlx::query_scalar(
        "select jsonb_build_object('esercizio', r.esercizio, 'nodo', r.nodo, 'numero', r.numero, 'titolo', r.titolo, 'descrizione', r.descrizione,
                'categoria', r.categoria, 'probabilita', r.probabilita, 'impatto', r.impatto, 'probabilitaResidua', r.probabilita_residua,
                'impattoResiduo', r.impatto_residuo, 'responsabile', r.responsabile, 'stato', r.stato, 'motivo', r.motivo,
                'misure', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'descrizione', x.descrizione, 'responsabile', x.responsabile,
                                                     'scadenza', x.scadenza, 'stato', x.stato, 'fattaIl', x.fatta_il) order by x.ordine)
                                      from rischio_misura x where x.rischio = r.id), '[]'::jsonb))
           from rischio r where r.id = $1",
    )
    .bind(id)
    .fetch_optional(&mut **tx)
    .await?)
}

async fn registra(lavoro: &mut Lavoro<'_>, id: Uuid, prima: Option<Value>) -> Esito<()> {
    let dopo = foto(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("rischio", &id.to_string(), prima.as_ref(), dopo.as_ref()).await
}

/// Un rischio intero, con le misure e i riesami; con `lingua`, il titolo del nodo in quella lingua.
#[utoipa::path(get, path = "/api/rischi/{id}", tag = "rischi", operation_id = "rischiLeggi", params(("id" = Uuid, Path), LinguaChiesta),
    responses((status = 200, body = RischioDelRegistro), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail)))]
async fn leggi(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Query(l): Query<LinguaChiesta>) -> Esito<Json<RischioDelRegistro>> {
    leggi_rischio(&stato, &chi, id, l.lingua.as_deref()).await.map(Json)
}

async fn leggi_rischio(stato: &Stato, chi: &Chi, id: Uuid, lingua: Option<&str>) -> Esito<RischioDelRegistro> {
    let modello = stato.modello().await?;
    let lingua = ordito_dati::traduzioni::lingua_chiesta(&modello, lingua)?;
    let mut db = stato.db.acquire().await?;
    let r = riga(&mut db, id, false).await?;
    let ruoli = ruoli(&mut db, chi, r.responsabile).await?;
    type RigaMisura = (Uuid, String, Option<Uuid>, Option<String>, String, Option<String>, bool);
    let misure: Vec<RigaMisura> = sqlx::query_as(
        "select id, descrizione, responsabile, to_char(scadenza, 'YYYY-MM-DD'), stato, to_char(fatta_il, 'YYYY-MM-DD'),
                coalesce(stato in ('da_fare', 'in_corso') and scadenza < current_date, false)
           from rischio_misura where rischio = $1 order by ordine",
    )
    .bind(id)
    .fetch_all(&mut *db)
    .await?;
    let di_una_misura = misure.iter().any(|m| m.2.is_some_and(|p| ruoli.persone.contains(&p)));
    if !(chi.ruolo.puo(Azione::Leggere, RISORSA) || ruoli.responsabile || di_una_misura) {
        return Err(Errore::Vietato("Questo rischio non è tuo".into()));
    }
    let m = matrice(&mut db).await?;
    let riesami: Vec<RigaRiesame> =
        sqlx::query_as("select quando, autore, probabilita, impatto, nota from rischio_riesame where rischio = $1 order by quando desc, id desc")
            .bind(id)
            .fetch_all(&mut *db)
            .await?;
    let persone: Vec<Uuid> = r.responsabile.into_iter().chain(misure.iter().filter_map(|m| m.2)).collect();
    let nomi = ordito_ente::nomi_delle_persone(&mut db, &persone).await?;
    let persona = |id: Uuid| PersonaDelRischio { id, nome: nomi.get(&id).cloned().unwrap_or_default() };
    let nodi = nodi_dei_rischi(&mut db, &modello, [r.albero], lingua.as_deref()).await?;
    let stato_rischio = stato_del_rischio(&r.stato);
    let puoi = azioni(&ruoli, stato_rischio);
    Ok(RischioDelRegistro {
        id,
        codice: codice(r.numero),
        esercizio: r.esercizio,
        nodo: nodo_mostrato(&nodi, &r),
        inerente: m.valuta(r.probabilita, r.impatto),
        residuo: r.probabilita_residua.zip(r.impatto_residuo).map(|(p, i)| m.valuta(p, i)),
        stato: stato_rischio,
        responsabile: r.responsabile.map(persona),
        misure: misure
            .into_iter()
            .map(|(id, descrizione, responsabile, scadenza, stato, fatta_il, scaduta)| MisuraDelRischio {
                id,
                descrizione,
                puoi_aggiornare: stato_rischio == StatoDelRischio::Aperto && (puoi.misure || responsabile.is_some_and(|p| ruoli.persone.contains(&p))),
                responsabile: responsabile.map(persona),
                scadenza,
                stato: StatoDellaMisura::da(&stato),
                fatta_il,
                scaduta,
            })
            .collect(),
        riesami: riesami
            .into_iter()
            .map(|(quando, autore, p, i, nota)| RiesameDelRischio { quando, autore, valutazione: m.valuta(p, i), nota })
            .collect(),
        titolo: r.titolo,
        descrizione: r.descrizione,
        categoria: r.categoria,
        motivo: r.motivo,
        puoi,
    })
}

/// Il rischio bloccato e i ruoli di chi agisce; `Vietato` se non lo gestisce, 422 se è nello stato sbagliato.
async fn per_gestire(lavoro: &mut Lavoro<'_>, chi: &Chi, id: Uuid, aperto: bool, cosa: &str) -> Esito<(RigaRischio, Ruoli)> {
    let r = riga(lavoro.tx(), id, true).await?;
    let ruoli = ruoli(lavoro.tx(), chi, r.responsabile).await?;
    if !ruoli.gestisce() {
        return Err(Errore::Vietato(format!("Non puoi {cosa}: il rischio non è tuo")));
    }
    if (stato_del_rischio(&r.stato) == StatoDelRischio::Aperto) != aperto {
        return Err(Errore::regola("rischi.stato", format!("Il rischio è {}: adesso non si può {cosa}", r.stato)));
    }
    esigi_quando(lavoro.tx(), chi, r.esercizio, !ruoli.responsabile, Azione::Modificare).await?;
    Ok((r, ruoli))
}

/// Cambia un rischio aperto: titolo, descrizione, categoria, la valutazione inerente, il responsabile.
#[utoipa::path(patch, path = "/api/rischi/{id}", tag = "rischi", operation_id = "rischiModifica", params(("id" = Uuid, Path)),
    request_body = ModificaRischio,
    responses((status = 200, body = RischioDelRegistro), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn modifica(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(x): Corpo<ModificaRischio>) -> Esito<Json<RischioDelRegistro>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let (r, _) = per_gestire(&mut lavoro, &chi, id, true, "cambiarlo").await?;
    let m = matrice(lavoro.tx()).await?;
    let titolo = match &x.titolo {
        Some(t) => testo(Some(t)).ok_or_else(|| Errore::campo("titolo", "Manca il titolo"))?,
        None => r.titolo.clone(),
    };
    let descrizione = x.descrizione.map_or(r.descrizione.clone(), |d| testo(d.as_deref()));
    let categoria = x.categoria.map_or(r.categoria.clone(), |c| testo(c.as_deref()));
    let (p, i) = (x.probabilita.unwrap_or(r.probabilita), x.impatto.unwrap_or(r.impatto));
    let responsabile = x.responsabile.unwrap_or(r.responsabile);
    m.esigi_valori(p, i)?;
    m.esigi_categoria(categoria.as_deref())?;
    esigi_persona(lavoro.tx(), responsabile, "responsabile").await?;
    let prima = foto(lavoro.tx(), id).await?;
    sqlx::query("update rischio set titolo = $2, descrizione = $3, categoria = $4, probabilita = $5, impatto = $6, responsabile = $7 where id = $1")
        .bind(id)
        .bind(&titolo)
        .bind(&descrizione)
        .bind(&categoria)
        .bind(p)
        .bind(i)
        .bind(responsabile)
        .execute(&mut **lavoro.tx())
        .await?;
    registra(&mut lavoro, id, prima).await?;
    lavoro.chiudi().await?;
    leggi_rischio(&stato, &chi, id, None).await.map(Json)
}

/// Un riesame: la valutazione residua, con la nota. Resta nella serie dei riesami.
#[utoipa::path(post, path = "/api/rischi/{id}/riesame", tag = "rischi", operation_id = "rischiRiesame", params(("id" = Uuid, Path)),
    request_body = RiesameNuovo,
    responses((status = 200, body = RischioDelRegistro), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn riesame(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(x): Corpo<RiesameNuovo>) -> Esito<Json<RischioDelRegistro>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    per_gestire(&mut lavoro, &chi, id, true, "riesaminarlo").await?;
    matrice(lavoro.tx()).await?.esigi_valori(x.probabilita, x.impatto)?;
    let prima = foto(lavoro.tx(), id).await?;
    sqlx::query("insert into rischio_riesame (rischio, autore, probabilita, impatto, nota) values ($1, $2, $3, $4, $5)")
        .bind(id)
        .bind(&chi.nome)
        .bind(x.probabilita)
        .bind(x.impatto)
        .bind(testo(x.nota.as_deref()))
        .execute(&mut **lavoro.tx())
        .await?;
    sqlx::query("update rischio set probabilita_residua = $2, impatto_residuo = $3 where id = $1").bind(id).bind(x.probabilita).bind(x.impatto).execute(&mut **lavoro.tx()).await?;
    registra(&mut lavoro, id, prima).await?;
    lavoro.chiudi().await?;
    leggi_rischio(&stato, &chi, id, None).await.map(Json)
}

async fn cambia_stato(stato: &Stato, chi: &Chi, id: Uuid, motivo: Option<String>, aperto: bool) -> Esito<Json<RischioDelRegistro>> {
    let cosa = if aperto { "chiuderlo" } else { "riaprirlo" };
    let motivo = testo(motivo.as_deref()).ok_or_else(|| Errore::campo("motivo", format!("Per {cosa} serve il motivo")))?;
    let mut lavoro = Lavoro::apri(stato, chi, Motivo::Modifica, None).await?;
    per_gestire(&mut lavoro, chi, id, aperto, cosa).await?;
    let prima = foto(lavoro.tx(), id).await?;
    sqlx::query("update rischio set stato = $2, motivo = $3 where id = $1")
        .bind(id)
        .bind(if aperto { "chiuso" } else { "aperto" })
        .bind(&motivo)
        .execute(&mut **lavoro.tx())
        .await?;
    registra(&mut lavoro, id, prima).await?;
    lavoro.chiudi().await?;
    leggi_rischio(stato, chi, id, None).await.map(Json)
}

/// Chiude un rischio, col motivo.
#[utoipa::path(post, path = "/api/rischi/{id}/chiudi", tag = "rischi", operation_id = "rischiChiudi", params(("id" = Uuid, Path)),
    request_body = MotivoDelRischio,
    responses((status = 200, body = RischioDelRegistro), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn chiudi(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(x): Corpo<MotivoDelRischio>) -> Esito<Json<RischioDelRegistro>> {
    cambia_stato(&stato, &chi, id, x.motivo, true).await
}

/// Riapre un rischio chiuso, col motivo.
#[utoipa::path(post, path = "/api/rischi/{id}/riapri", tag = "rischi", operation_id = "rischiRiapri", params(("id" = Uuid, Path)),
    request_body = MotivoDelRischio,
    responses((status = 200, body = RischioDelRegistro), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn riapri(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(x): Corpo<MotivoDelRischio>) -> Esito<Json<RischioDelRegistro>> {
    cambia_stato(&stato, &chi, id, x.motivo, false).await
}

// ---------------------------------------------------------------------------------------------------------------
// Le misure
// ---------------------------------------------------------------------------------------------------------------

/// Una misura di trattamento nuova, da fare.
#[utoipa::path(post, path = "/api/rischi/{id}/misure", tag = "rischi", operation_id = "rischiMisuraCrea", params(("id" = Uuid, Path)),
    request_body = NuovaMisura,
    responses((status = 200, body = RischioDelRegistro), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn nuova_misura(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(x): Corpo<NuovaMisura>) -> Esito<Json<RischioDelRegistro>> {
    let descrizione = testo(Some(&x.descrizione)).ok_or_else(|| Errore::campo("descrizione", "Manca la descrizione"))?;
    let scadenza = data(x.scadenza.as_deref(), "scadenza")?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    per_gestire(&mut lavoro, &chi, id, true, "aggiungere misure").await?;
    esigi_persona(lavoro.tx(), x.responsabile, "responsabile").await?;
    let prima = foto(lavoro.tx(), id).await?;
    let ordine: i32 = sqlx::query_scalar("select coalesce(max(ordine), 0) + 1 from rischio_misura where rischio = $1").bind(id).fetch_one(&mut **lavoro.tx()).await?;
    sqlx::query("insert into rischio_misura (id, rischio, descrizione, responsabile, scadenza, ordine) values ($1, $2, $3, $4, $5, $6)")
        .bind(Uuid::new_v4())
        .bind(id)
        .bind(&descrizione)
        .bind(x.responsabile)
        .bind(scadenza)
        .bind(ordine)
        .execute(&mut **lavoro.tx())
        .await?;
    registra(&mut lavoro, id, prima).await?;
    lavoro.chiudi().await?;
    leggi_rischio(&stato, &chi, id, None).await.map(Json)
}

/// Cambia una misura: chi gestisce il rischio tutto, il responsabile della misura solo lo stato. Fatta, prende la data
/// di oggi; tornata indietro, la perde.
#[utoipa::path(patch, path = "/api/rischi/misure/{id}", tag = "rischi", operation_id = "rischiMisuraModifica", params(("id" = Uuid, Path)),
    request_body = ModificaMisura,
    responses((status = 200, body = RischioDelRegistro), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn modifica_misura(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(x): Corpo<ModificaMisura>) -> Esito<Json<RischioDelRegistro>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let misura: Option<RigaMisuraDaCambiare> =
        sqlx::query_as("select rischio, descrizione, responsabile, scadenza, stato from rischio_misura where id = $1 for update")
            .bind(id)
            .fetch_optional(&mut **lavoro.tx())
            .await?;
    let (rischio, descrizione, responsabile, scadenza, stato_prima) = misura.ok_or_else(|| Errore::NonTrovato("La misura non c'è".into()))?;
    let r = riga(lavoro.tx(), rischio, true).await?;
    let ruoli = ruoli(lavoro.tx(), &chi, r.responsabile).await?;
    let della_misura = responsabile.is_some_and(|p| ruoli.persone.contains(&p));
    let solo_stato = x.descrizione.is_none() && x.responsabile.is_none() && x.scadenza.is_none();
    if !(ruoli.gestisce() || (della_misura && solo_stato)) {
        return Err(Errore::Vietato(if della_misura { "Della tua misura cambi solo lo stato".into() } else { "Non puoi cambiare questa misura".into() }));
    }
    if stato_del_rischio(&r.stato) == StatoDelRischio::Chiuso {
        return Err(Errore::regola("rischi.stato", "Il rischio è chiuso: le sue misure non cambiano"));
    }
    esigi_quando(lavoro.tx(), &chi, r.esercizio, !(ruoli.responsabile || della_misura), Azione::Modificare).await?;
    let descrizione = match &x.descrizione {
        Some(d) => testo(Some(d)).ok_or_else(|| Errore::campo("descrizione", "Manca la descrizione"))?,
        None => descrizione,
    };
    let responsabile = x.responsabile.unwrap_or(responsabile);
    esigi_persona(lavoro.tx(), responsabile, "responsabile").await?;
    let scadenza = match &x.scadenza {
        Some(s) => data(s.as_deref(), "scadenza")?,
        None => scadenza,
    };
    let nuovo = x.stato.unwrap_or(StatoDellaMisura::da(&stato_prima));
    let prima = foto(lavoro.tx(), rischio).await?;
    sqlx::query(
        "update rischio_misura set descrizione = $2, responsabile = $3, scadenza = $4, stato = $5,
                fatta_il = case when $5 = 'fatta' then coalesce(fatta_il, current_date) else null end
          where id = $1",
    )
    .bind(id)
    .bind(&descrizione)
    .bind(responsabile)
    .bind(scadenza)
    .bind(nuovo.nome())
    .execute(&mut **lavoro.tx())
    .await?;
    registra(&mut lavoro, rischio, prima).await?;
    lavoro.chiudi().await?;
    leggi_rischio(&stato, &chi, rischio, None).await.map(Json)
}

/// Un rischio in sintesi, per chi lo mostra altrove (l'assistente): codice, titolo, nodo, stato, livello attuale.
#[derive(Debug, Clone)]
pub struct RischioInSintesi {
    pub codice: String,
    pub titolo: String,
    pub nodo: Uuid,
    pub aperto: bool,
    pub livello: String,
    pub punteggio: i32,
}

/// I rischi di un esercizio in sintesi, in ordine di codice; senza matrice, nessuno.
pub async fn sintesi_dell_esercizio(db: &mut PgConnection, esercizio: Uuid) -> Esito<Vec<RischioInSintesi>> {
    let d: Option<Value> = sqlx::query_scalar("select definizione from rischi_matrice where chiave = '*'").fetch_optional(&mut *db).await?;
    let Some(d) = d else { return Ok(Vec::new()) };
    let m: MatriceDeiRischi = serde_json::from_value(d).map_err(|e| Errore::Interno(e.into()))?;
    type Riga = (i32, String, Uuid, String, i32, i32, Option<i32>, Option<i32>);
    let righe: Vec<Riga> = sqlx::query_as(
        "select numero, titolo, nodo, stato, probabilita, impatto, probabilita_residua, impatto_residuo from rischio where esercizio = $1 order by numero",
    )
    .bind(esercizio)
    .fetch_all(&mut *db)
    .await?;
    Ok(righe
        .into_iter()
        .map(|(n, titolo, nodo, stato, p, i, pr, ir)| {
            let (p, i) = pr.zip(ir).unwrap_or((p, i));
            let v = m.valuta(p, i);
            let livello = m.soglie.iter().find(|s| s.nome == v.livello).map_or(v.livello.clone(), |s| s.etichetta.clone());
            RischioInSintesi { codice: codice(n), titolo, nodo, aperto: stato == "aperto", livello, punteggio: v.punteggio }
        })
        .collect())
}

// ---------------------------------------------------------------------------------------------------------------
// La mappa
// ---------------------------------------------------------------------------------------------------------------

/// I conti della mappa: per ogni cella e livello, quanti rischi aperti ci stanno con la valutazione inerente e con
/// quella attuale (la residua, o l'inerente finché non c'è un riesame).
pub fn conta_mappa(m: &MatriceDeiRischi, aperti: &[RischioNellaMappa]) -> (Vec<CellaDellaMappa>, Vec<ContoPerLivello>) {
    let mut inerenti: HashMap<Coppia, i64> = HashMap::new();
    let mut attuali: HashMap<Coppia, i64> = HashMap::new();
    for (inerente, attuale) in aperti {
        *inerenti.entry(*inerente).or_default() += 1;
        *attuali.entry(*attuale).or_default() += 1;
    }
    let mut celle = Vec::new();
    for p in 1..=m.probabilita.len() as i32 {
        for i in 1..=m.impatto.len() as i32 {
            let v = m.valuta(p, i);
            celle.push(CellaDellaMappa {
                probabilita: p,
                impatto: i,
                punteggio: v.punteggio,
                livello: v.livello,
                inerenti: inerenti.get(&(p, i)).copied().unwrap_or(0),
                attuali: attuali.get(&(p, i)).copied().unwrap_or(0),
            });
        }
    }
    let livelli = m
        .soglie
        .iter()
        .map(|s| ContoPerLivello {
            livello: s.nome.clone(),
            inerenti: celle.iter().filter(|c| c.livello == s.nome).map(|c| c.inerenti).sum(),
            attuali: celle.iter().filter(|c| c.livello == s.nome).map(|c| c.attuali).sum(),
        })
        .collect();
    (celle, livelli)
}

/// La mappa dei rischi aperti di un esercizio (o di un suo albero): chi ha `leggere` su `_rischi`.
#[utoipa::path(get, path = "/api/rischi/mappa", tag = "rischi", operation_id = "rischiMappa", params(FiltroMappa),
    responses((status = 200, body = MappaDeiRischi), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn mappa(State(stato): State<Stato>, chi: Chi, Query(f): Query<FiltroMappa>) -> Esito<Json<MappaDeiRischi>> {
    chi.ruolo.esigi(Azione::Leggere, RISORSA, ETICHETTA)?;
    let mut db = stato.db.acquire().await?;
    let m = matrice(&mut db).await?;
    let righe: Vec<RigaDellaMappa> = sqlx::query_as(
        "select r.probabilita, r.impatto, r.probabilita_residua, r.impatto_residuo, r.stato from rischio r join albero_nodo n on n.id = r.nodo
          where r.esercizio = $1 and ($2::uuid is null or n.albero = $2)",
    )
    .bind(f.esercizio)
    .bind(f.albero)
    .fetch_all(&mut *db)
    .await?;
    let aperti: Vec<RischioNellaMappa> = righe
        .iter()
        .filter(|r| r.4 == "aperto")
        .map(|(p, i, pr, ir, _)| ((*p, *i), pr.zip(*ir).unwrap_or((*p, *i))))
        .collect();
    let misure_scadute: i64 = sqlx::query_scalar(
        "select count(*) from rischio_misura x join rischio r on r.id = x.rischio join albero_nodo n on n.id = r.nodo
          where r.esercizio = $1 and ($2::uuid is null or n.albero = $2) and r.stato = 'aperto'
            and x.stato in ('da_fare', 'in_corso') and x.scadenza < current_date",
    )
    .bind(f.esercizio)
    .bind(f.albero)
    .fetch_one(&mut *db)
    .await?;
    let (celle, livelli) = conta_mappa(&m, &aperti);
    Ok(Json(MappaDeiRischi { celle, livelli, aperti: aperti.len() as i64, chiusi: (righe.len() - aperti.len()) as i64, misure_scadute }))
}

// ---------------------------------------------------------------------------------------------------------------
// Le regole sugli elementi
// ---------------------------------------------------------------------------------------------------------------

/// Le regole dei rischi sugli elementi del motore: una persona o un esercizio che un rischio cita non si eliminano.
pub struct RegoleRischi;

impl Regole for RegoleRischi {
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
            let quanti: i64 = sqlx::query_scalar(
                "select (select count(*) from rischio where responsabile = $1 or esercizio = $1) + (select count(*) from rischio_misura where responsabile = $1)",
            )
            .bind(id)
            .fetch_one(&mut *db)
            .await?;
            if quanti > 0 {
                return Err(Errore::Conflitto(format!("«{}» compare nel registro dei rischi: non si elimina", c.singolare.as_deref().unwrap_or(&c.etichetta))));
            }
            Ok(())
        })
    }
}

/// Una matrice d'esempio, per le prove: 3×3, tre livelli, due categorie.
#[doc(hidden)]
pub fn matrice_di_prova() -> Value {
    let livelli = |a: &str, b: &str, c: &str| json!([{ "etichetta": a }, { "etichetta": b }, { "etichetta": c }]);
    json!({ "probabilita": livelli("Rara", "Possibile", "Probabile"), "impatto": livelli("Lieve", "Serio", "Grave"),
        "soglie": [{ "nome": "basso", "etichetta": "Basso", "da": 1 }, { "nome": "medio", "etichetta": "Medio", "da": 3 }, { "nome": "alto", "etichetta": "Alto", "da": 6 }],
        "categorie": [{ "codice": "OPE", "etichetta": "Operativo" }, { "codice": "LEG", "etichetta": "Legale" }] })
}

#[cfg(test)]
mod prove {
    use super::*;

    fn m() -> MatriceDeiRischi {
        serde_json::from_value(matrice_di_prova()).unwrap()
    }

    #[test]
    fn la_matrice_si_controlla() {
        assert!(esigi_matrice(&m()).is_ok());
        let mut x = m();
        x.soglie[0].da = 2;
        assert!(esigi_matrice(&x).is_err(), "la prima da 1");
        let mut x = m();
        x.soglie[2].da = 3;
        assert!(esigi_matrice(&x).is_err(), "le soglie crescono");
        let mut x = m();
        x.soglie[2].da = 10;
        assert!(esigi_matrice(&x).is_err(), "oltre 3×3");
        let mut x = m();
        x.impatto.truncate(1);
        assert!(esigi_matrice(&x).is_err(), "una scala di un livello");
    }

    #[test]
    fn il_livello_del_prodotto() {
        let x = m();
        assert_eq!([1, 2, 3, 4, 6, 9].map(|p| x.livello(p)), ["basso", "basso", "medio", "medio", "alto", "alto"]);
        assert_eq!(x.valuta(2, 3).punteggio, 6);
    }

    #[test]
    fn la_mappa_conta_inerenti_e_attuali() {
        let (celle, livelli) = conta_mappa(&m(), &[((3, 3), (1, 2)), ((3, 3), (3, 3)), ((1, 1), (1, 1))]);
        assert_eq!(celle.len(), 9);
        let cella = |p, i| celle.iter().find(|c| c.probabilita == p && c.impatto == i).unwrap();
        assert_eq!((cella(3, 3).inerenti, cella(3, 3).attuali, cella(1, 2).attuali), (2, 1, 1));
        let conti: Vec<(&str, i64, i64)> = livelli.iter().map(|l| (l.livello.as_str(), l.inerenti, l.attuali)).collect();
        assert_eq!(conti, vec![("basso", 1, 2), ("medio", 0, 0), ("alto", 2, 1)]);
    }
}
