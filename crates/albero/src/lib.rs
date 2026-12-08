//! Gli alberi di EPM (R1b, `PIANO.md` §4): l'organigramma, il piano e ogni altra gerarchia, uno per tipo ed esercizio.
//!
//! L'albero porta solo la gerarchia, in tabelle sue (`albero_tipo`, `albero`, `albero_nodo`); il contenuto sta negli
//! elementi del motore dei dati, una collezione per tipo di nodo. Le regole:
//!
//! - **la scala**: il tipo d'albero elenca per ogni collezione il gradino (1 è il più alto). Un figlio sta sotto un
//!   padre dello stesso gradino o di uno più alto, mai di uno più basso;
//! - **un nodo, un elemento**: ogni nodo porta un elemento della scala, un elemento sta in un nodo solo, e se la sua
//!   collezione ha il campo `esercizio` è quello dell'albero. L'elemento si crea con l'API del motore, poi il nodo;
//! - **due codici**: quello interno si sceglie alla nascita (o lo dà il server, `0001`, `0002`…) e non cambia; la
//!   posizione (`001.002`) si ricava da padre e ordine e si ricalcola a ogni spostamento;
//! - **un nodo non si cancella, si chiude**, con il suo sottoalbero; l'elemento di un nodo non si elimina (409,
//!   [`RegoleAlbero`]) e non cambia esercizio;
//! - **il riporto** clona i nodi aperti in un albero dell'esercizio nuovo: elementi nuovi, indipendenti, con i campi
//!   che il tipo riporta, gli stessi codici interni;
//! - ogni operazione è un `Lavoro`: la revisione porta la storia dei nodi (`albero_nodo`, padre, ordine, codice,
//!   chiusura), degli alberi e dei tipi.
//!
//! I permessi: la risorsa `_alberi` dei ruoli (leggere, creare alberi e riporti, modificare i nodi); per il riporto
//! anche la creazione nelle collezioni, e le regole del prodotto su ogni elemento nuovo. Il titolo di un nodo si vede
//! se si leggono gli elementi della sua collezione.
//!
//! Le lingue (R6): `?lingua=en` dà i titoli dei nodi nella lingua chiesta, dove il campo del titolo è traducibile e la
//! traduzione c'è (se no quello della principale), e le etichette dei tipi d'albero dal loro blocco `traduzioni`.

use std::collections::{BTreeMap, HashMap, HashSet};

use axum::Json;
use axum::extract::{Path, Query, State};
use ordito_base::Chi;
use ordito_base::contesto::Futuro;
use ordito_base::errore::{Corpo, Errore, Esito};
use ordito_base::permessi::Azione;
use ordito_dati::Stato;
use ordito_dati::flussi::Transizione;
use ordito_dati::modello::{Collezione, Modello, TipoCampo};
use ordito_dati::regole::Regole;
use ordito_dati::storia::{Lavoro, Motivo};
use ordito_dati::traduzioni::LinguaChiesta;
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value, json};
use sqlx::migrate::Migrator;
use sqlx::{PgConnection, Postgres, Transaction};
use utoipa::{IntoParams, ToSchema};
use utoipa_axum::router::OpenApiRouter;
use utoipa_axum::routes;
use uuid::Uuid;

/// La risorsa dei ruoli che dà gli alberi.
pub const RISORSA: &str = "_alberi";
pub const ETICHETTA: &str = "Alberi";
/// Il campo con cui un elemento appartiene a un esercizio (come nel calendario di `ordito-ente`).
const ESERCIZIO: &str = "esercizio";
/// La collezione degli esercizi, dal modulo `ente`.
const ESERCIZI: &str = "esercizi";

/// Le tabelle degli alberi, nello schema del prodotto con la loro tabella delle migrazioni.
pub fn migrazioni(schema: &'static str) -> Migrator {
    ordito_base::avvio::migrazioni_del_prodotto(sqlx::migrate!("./migrations"), schema, "albero")
}

pub fn rotte() -> OpenApiRouter<Stato> {
    OpenApiRouter::new()
        .routes(routes!(elenco, crea))
        .routes(routes!(leggi))
        .routes(routes!(crea_nodo))
        .routes(routes!(riporta))
        .routes(routes!(sposta))
        .routes(routes!(chiudi))
        .routes(routes!(tipi))
        .routes(routes!(scrivi_tipo))
}

// ---------------------------------------------------------------------------------------------------------------
// Il contratto
// ---------------------------------------------------------------------------------------------------------------

/// Un tipo d'albero e la sua scala.
#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TipoAlbero {
    pub nome: String,
    pub etichetta: String,
    pub scala: Vec<TipoDiNodo>,
    /// L'etichetta nelle altre lingue del modello: `{ "en": "Sustainability plan" }`.
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub traduzioni: BTreeMap<String, String>,
}

/// Una collezione sulla scala di un tipo d'albero.
#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TipoDiNodo {
    pub collezione: String,
    /// 1 è il gradino più alto; più gradini possono essere uguali.
    pub gradino: u32,
    /// Il campo che dà il titolo del nodo.
    #[serde(default = "campo_titolo")]
    pub titolo: String,
    /// I campi che il riporto copia nell'elemento dell'esercizio nuovo.
    #[serde(default)]
    pub riporta: Vec<String>,
    /// I nodi di questa collezione portano indicatori (`ordito-piano`).
    #[serde(default)]
    pub indicatori: bool,
    /// I valori dei loro indicatori passano dalla proposta e dalla validazione; senza, scritti sono validati.
    #[serde(default)]
    pub validazione: bool,
}

fn campo_titolo() -> String {
    "titolo".into()
}

impl TipoAlbero {
    /// L'etichetta nella lingua `lingua`, dove il tipo la traduce.
    pub fn nella_lingua(mut self, lingua: Option<&str>) -> Self {
        if let Some(t) = lingua.and_then(|l| self.traduzioni.get(l)) {
            self.etichetta = t.clone();
        }
        self
    }

    /// Il tipo di nodo di una collezione sulla scala.
    pub fn gradino(&self, collezione: &str) -> Option<&TipoDiNodo> {
        self.scala.iter().find(|t| t.collezione == collezione)
    }
}

/// Un albero di un esercizio.
#[derive(Debug, Serialize, ToSchema, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct AlberoDiEsercizio {
    pub id: Uuid,
    pub tipo: String,
    pub esercizio: Uuid,
    /// I nodi, aperti e chiusi.
    pub nodi: i64,
}

/// Un nodo come si legge: la gerarchia e il titolo del suo elemento.
#[derive(Debug, Serialize, ToSchema, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct NodoAlbero {
    pub id: Uuid,
    pub padre: Option<Uuid>,
    pub elemento: Uuid,
    pub collezione: String,
    /// Senza, se chi legge non vede la collezione.
    pub titolo: Option<String>,
    /// Il codice interno, che non cambia.
    pub codice: String,
    /// Il codice completo (`001.002`), che segue gli spostamenti.
    pub posizione: String,
    pub profondita: i32,
    pub ordine: i32,
    #[serde(serialize_with = "ordito_base::tempo::istante_opzionale")]
    #[schema(value_type = Option<String>)]
    pub chiuso_il: Option<chrono::DateTime<chrono::Utc>>,
}

/// Un albero intero, nell'ordine delle posizioni.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AlberoLetto {
    pub albero: AlberoDiEsercizio,
    pub nodi: Vec<NodoAlbero>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct NuovoAlbero {
    pub tipo: String,
    pub esercizio: Uuid,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct NuovoNodo {
    pub elemento: Uuid,
    /// Senza, una radice.
    pub padre: Option<Uuid>,
    /// Il codice interno; senza, lo dà il server.
    pub codice: Option<String>,
    /// Il posto fra i fratelli, da 1; senza, in fondo.
    pub ordine: Option<i32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct SpostaNodo {
    /// Il padre nuovo; senza, il nodo diventa una radice.
    pub padre: Option<Uuid>,
    /// Il posto fra i fratelli nuovi, da 1; senza, in fondo.
    pub ordine: Option<i32>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RiportoAlbero {
    /// L'esercizio nuovo.
    pub esercizio: Uuid,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct FiltroAlberi {
    pub esercizio: Option<Uuid>,
    pub tipo: Option<String>,
}

// ---------------------------------------------------------------------------------------------------------------
// I tipi
// ---------------------------------------------------------------------------------------------------------------

/// I tipi d'albero; con `lingua`, le etichette in quella lingua dove il tipo le traduce.
#[utoipa::path(get, path = "/api/alberi/tipi", tag = "alberi", operation_id = "alberiTipi", params(LinguaChiesta),
    responses((status = 200, body = Vec<TipoAlbero>), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail)))]
async fn tipi(State(stato): State<Stato>, chi: Chi, Query(l): Query<LinguaChiesta>) -> Esito<Json<Vec<TipoAlbero>>> {
    chi.ruolo.esigi(Azione::Leggere, RISORSA, ETICHETTA)?;
    let modello = stato.modello().await?;
    let lingua = lingua_del_modello(&modello, l.lingua.as_deref())?;
    let righe: Vec<(Value,)> = sqlx::query_as("select definizione from albero_tipo order by nome").fetch_all(&stato.db).await?;
    righe
        .into_iter()
        .map(|(d,)| serde_json::from_value::<TipoAlbero>(d).map(|t| t.nella_lingua(lingua.as_deref())).map_err(|e| Errore::Interno(e.into())))
        .collect::<Esito<_>>()
        .map(Json)
}

/// La lingua chiesta, se è una delle lingue del modello oltre la principale; `None` per la principale o senza. Un
/// codice che il modello non ha è un 400. (Le etichette valgono anche sullo schema di Trama, dove i dati non si
/// traducono: per questo non basta `traduzioni::lingua_chiesta`.)
fn lingua_del_modello(modello: &Modello, chiesta: Option<&str>) -> Esito<Option<String>> {
    match chiesta.map(str::trim).filter(|l| !l.is_empty()) {
        None => Ok(None),
        Some(l) if modello.lingue.first().is_some_and(|p| p == l) => Ok(None),
        Some(l) if modello.lingue.iter().any(|x| x == l) => Ok(Some(l.to_owned())),
        Some(l) => Err(Errore::campo("lingua", format!("La lingua «{l}» non è fra quelle del modello"))),
    }
}

/// Scrive un tipo d'albero (gli amministratori). La scala si controlla sul modello di adesso.
#[utoipa::path(put, path = "/api/alberi/tipi/{nome}", tag = "alberi", operation_id = "alberiTipoScrivi",
    params(("nome" = String, Path)), request_body = TipoAlbero,
    responses((status = 200, body = TipoAlbero), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn scrivi_tipo(State(stato): State<Stato>, chi: Chi, Path(nome): Path<String>, Corpo(tipo): Corpo<TipoAlbero>) -> Esito<Json<TipoAlbero>> {
    chi.esigi_amministratore()?;
    if tipo.nome != nome {
        return Err(Errore::campo("nome", "Il nome del corpo non è quello dell'indirizzo"));
    }
    let modello = stato.modello().await?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    scrivi_tipo_in(&mut lavoro, &modello, &tipo).await?;
    lavoro.chiudi().await?;
    Ok(Json(tipo))
}

/// Scrive un tipo d'albero nel lavoro, dopo i controlli; `false` se c'era già uguale (allora non scrive niente). Lo usa
/// anche il pacchetto d'installazione, che allinea i suoi tipi a ogni avvio.
pub async fn scrivi_tipo_in(lavoro: &mut Lavoro<'_>, modello: &Modello, tipo: &TipoAlbero) -> Esito<bool> {
    esigi_tipo(modello, tipo)?;
    let definizione = serde_json::to_value(tipo).map_err(|e| Errore::Interno(e.into()))?;
    let prima: Option<(Value,)> = sqlx::query_as("select definizione from albero_tipo where nome = $1 for update").bind(&tipo.nome).fetch_optional(&mut **lavoro.tx()).await?;
    if prima.as_ref().is_some_and(|p| p.0 == definizione) {
        return Ok(false);
    }
    sqlx::query("insert into albero_tipo (nome, definizione) values ($1, $2) on conflict (nome) do update set definizione = excluded.definizione")
        .bind(&tipo.nome)
        .bind(&definizione)
        .execute(&mut **lavoro.tx())
        .await?;
    lavoro.storia_risorsa("albero_tipo", &tipo.nome, prima.as_ref().map(|p| &p.0), Some(&definizione)).await?;
    Ok(true)
}

fn nome_semplice(s: &str) -> bool {
    !s.is_empty() && s.len() <= 60 && s.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '_')
}

fn testuale(t: &TipoCampo) -> bool {
    matches!(t, TipoCampo::Stringa | TipoCampo::Testo | TipoCampo::Slug | TipoCampo::Email | TipoCampo::Url | TipoCampo::Telefono)
}

fn esigi_tipo(modello: &Modello, tipo: &TipoAlbero) -> Esito<()> {
    if !nome_semplice(&tipo.nome) {
        return Err(Errore::campo("nome", "Il nome è fatto di lettere minuscole, cifre e trattini bassi"));
    }
    if tipo.etichetta.trim().is_empty() {
        return Err(Errore::campo("etichetta", "Manca l'etichetta"));
    }
    if tipo.scala.is_empty() {
        return Err(Errore::campo("scala", "La scala ha almeno una collezione"));
    }
    for (l, t) in &tipo.traduzioni {
        if !ordito_dati::traduzioni::lingua_valida(l) {
            return Err(Errore::campo("traduzioni", format!("«{l}» non è un codice di lingua (it, en, de-CH)")));
        }
        if t.trim().is_empty() {
            return Err(Errore::campo(&format!("traduzioni.{l}"), "Manca l'etichetta"));
        }
    }
    let mut viste = HashSet::new();
    for (i, t) in tipo.scala.iter().enumerate() {
        let campo = |nome: &str| format!("scala[{i}].{nome}");
        let c = modello.collezione(&t.collezione).map_err(|_| Errore::campo(&campo("collezione"), format!("La collezione «{}» non c'è", t.collezione)))?;
        if !viste.insert(&t.collezione) {
            return Err(Errore::campo(&campo("collezione"), format!("«{}» sta già sulla scala", c.etichetta)));
        }
        if t.gradino == 0 {
            return Err(Errore::campo(&campo("gradino"), "Il gradino più alto è 1"));
        }
        if !c.campi.iter().any(|f| f.nome == t.titolo && testuale(&f.tipo)) {
            return Err(Errore::campo(&campo("titolo"), format!("«{}» non ha un campo di testo «{}»", c.etichetta, t.titolo)));
        }
        if t.validazione && !t.indicatori {
            return Err(Errore::campo(&campo("validazione"), "La validazione è dei valori degli indicatori: vuole gli indicatori"));
        }
        for r in &t.riporta {
            if r == ESERCIZIO || !c.campi.iter().any(|f| &f.nome == r && !f.tipo.senza_valore()) {
                return Err(Errore::campo(&campo("riporta"), format!("«{}» non ha un campo «{r}» da riportare", c.etichetta)));
            }
        }
    }
    Ok(())
}

/// Un tipo d'albero, con la sua scala.
pub async fn tipo_di(db: &mut PgConnection, nome: &str) -> Esito<TipoAlbero> {
    let d: Option<(Value,)> = sqlx::query_as("select definizione from albero_tipo where nome = $1").bind(nome).fetch_optional(db).await?;
    let (d,) = d.ok_or_else(|| Errore::regola("albero.tipo", format!("Il tipo d'albero «{nome}» non c'è")))?;
    serde_json::from_value(d).map_err(|e| Errore::Interno(e.into()))
}

// ---------------------------------------------------------------------------------------------------------------
// Gli alberi
// ---------------------------------------------------------------------------------------------------------------

const ALBERO: &str = "select a.id, a.tipo, a.esercizio, (select count(*) from albero_nodo n where n.albero = a.id) as nodi from albero a";

/// Gli alberi, di un esercizio o di un tipo.
#[utoipa::path(get, path = "/api/alberi", tag = "alberi", operation_id = "alberiElenco", params(FiltroAlberi),
    responses((status = 200, body = Vec<AlberoDiEsercizio>), (status = 403, body = ordito_base::errore::ProblemDetail)))]
async fn elenco(State(stato): State<Stato>, chi: Chi, Query(f): Query<FiltroAlberi>) -> Esito<Json<Vec<AlberoDiEsercizio>>> {
    chi.ruolo.esigi(Azione::Leggere, RISORSA, ETICHETTA)?;
    let righe = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "{ALBERO} where ($1::uuid is null or a.esercizio = $1) and ($2::text is null or a.tipo = $2) order by a.tipo, a.creato_il"
    )))
    .bind(f.esercizio)
    .bind(f.tipo)
    .fetch_all(&stato.db)
    .await?;
    Ok(Json(righe))
}

/// Un albero nuovo, vuoto, per un tipo e un esercizio.
#[utoipa::path(post, path = "/api/alberi", tag = "alberi", operation_id = "alberiCrea", request_body = NuovoAlbero,
    responses((status = 200, body = AlberoDiEsercizio), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn crea(State(stato): State<Stato>, chi: Chi, Corpo(n): Corpo<NuovoAlbero>) -> Esito<Json<AlberoDiEsercizio>> {
    chi.ruolo.esigi(Azione::Creare, RISORSA, ETICHETTA)?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let id = nuovo_albero(&mut lavoro, &n.tipo, n.esercizio, 0).await?;
    lavoro.chiudi().await?;
    albero(&mut *stato.db.acquire().await?, id).await.map(Json)
}

async fn nuovo_albero(lavoro: &mut Lavoro<'_>, tipo: &str, esercizio: Uuid, prossimo: i32) -> Esito<Uuid> {
    tipo_di(lavoro.tx(), tipo).await?;
    esigi_esercizio(lavoro.tx(), esercizio).await?;
    let gia: Option<(Uuid,)> = sqlx::query_as("select id from albero where tipo = $1 and esercizio = $2").bind(tipo).bind(esercizio).fetch_optional(&mut **lavoro.tx()).await?;
    if gia.is_some() {
        return Err(Errore::regola("albero.doppio", "Questo esercizio ha già un albero di questo tipo"));
    }
    let id = Uuid::new_v4();
    sqlx::query("insert into albero (id, tipo, esercizio, prossimo) values ($1, $2, $3, $4)")
        .bind(id)
        .bind(tipo)
        .bind(esercizio)
        .bind(prossimo)
        .execute(&mut **lavoro.tx())
        .await?;
    lavoro.storia_risorsa("albero", &id.to_string(), None, Some(&json!({ "tipo": tipo, "esercizio": esercizio }))).await?;
    Ok(id)
}

async fn esigi_esercizio(tx: &mut Transaction<'static, Postgres>, esercizio: Uuid) -> Esito<()> {
    let c: Option<(String,)> = sqlx::query_as("select collezione from elemento where id = $1").bind(esercizio).fetch_optional(&mut **tx).await?;
    match c {
        Some((c,)) if c == ESERCIZI => Ok(()),
        _ => Err(Errore::regola("albero.esercizio", "L'esercizio non c'è")),
    }
}

async fn albero(db: &mut PgConnection, id: Uuid) -> Esito<AlberoDiEsercizio> {
    sqlx::query_as(sqlx::AssertSqlSafe(format!("{ALBERO} where a.id = $1")))
        .bind(id)
        .fetch_optional(db)
        .await?
        .ok_or_else(|| Errore::NonTrovato("L'albero non c'è".into()))
}

#[derive(sqlx::FromRow)]
struct AlberoBloccato {
    tipo: String,
    esercizio: Uuid,
    prossimo: i32,
}

/// L'albero, bloccato fino alla fine del lavoro: le operazioni su uno stesso albero vanno in fila.
async fn blocca(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<AlberoBloccato> {
    sqlx::query_as("select tipo, esercizio, prossimo from albero where id = $1 for update")
        .bind(id)
        .fetch_optional(&mut **tx)
        .await?
        .ok_or_else(|| Errore::NonTrovato("L'albero non c'è".into()))
}

/// Un albero intero, con i titoli degli elementi, in una query; con `lingua`, i titoli in quella lingua.
#[utoipa::path(get, path = "/api/alberi/{id}", tag = "alberi", operation_id = "alberiLeggi", params(("id" = Uuid, Path), LinguaChiesta),
    responses((status = 200, body = AlberoLetto), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail)))]
async fn leggi(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Query(l): Query<LinguaChiesta>) -> Esito<Json<AlberoLetto>> {
    chi.ruolo.esigi(Azione::Leggere, RISORSA, ETICHETTA)?;
    let modello = stato.modello().await?;
    let lingua = ordito_dati::traduzioni::lingua_chiesta(&modello, l.lingua.as_deref())?;
    let mut db = stato.db.acquire().await?;
    let albero = albero(&mut db, id).await?;
    let tipo = tipo_di(&mut db, &albero.tipo).await?;
    let nodi = nodi(&mut db, &modello, Some(&chi), &tipo, id, None, lingua.as_deref()).await?;
    Ok(Json(AlberoLetto { albero, nodi }))
}

/// I nodi di un albero (o uno solo), col titolo dell'elemento dalla tabella della sua collezione; con `lingua`, dalla
/// tabella nella lingua, dove il titolo tradotto prende il posto di quello della principale.
async fn nodi(db: &mut PgConnection, modello: &Modello, chi: Option<&Chi>, tipo: &TipoAlbero, albero: Uuid, solo: Option<Uuid>, lingua: Option<&str>) -> Esito<Vec<NodoAlbero>> {
    let mut giunte = String::new();
    let mut titoli = Vec::new();
    for (i, t) in tipo.scala.iter().enumerate() {
        let Ok(c) = modello.collezione(&t.collezione) else { continue };
        let Some(tabella) = ordito_dati::traduzioni::tabella_nella_lingua(modello, c, lingua) else { continue };
        if chi.is_some_and(|chi| !chi.ruolo.puo(Azione::Leggere, &c.nome)) || !c.campi.iter().any(|f| f.nome == t.titolo && testuale(&f.tipo)) {
            continue;
        }
        giunte.push_str(&format!(" left join {tabella} t{i} on t{i}.id = n.elemento"));
        titoli.push(format!("t{i}.{}::text", ordito_dati::tabelle::q(&t.titolo)));
    }
    let titolo = match titoli.len() {
        0 => "null::text".to_owned(),
        1 => titoli.remove(0),
        _ => format!("coalesce({})", titoli.join(", ")),
    };
    // I nomi delle tabelle e dei campi vengono dal modello, controllato quando si scrive, e passano da `q`.
    let righe = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "select n.id, n.padre, n.elemento, e.collezione, {titolo} as titolo, n.codice, n.posizione, n.profondita, n.ordine, n.chiuso_il
           from albero_nodo n join elemento e on e.id = n.elemento{giunte}
          where n.albero = $1 and ($2::uuid is null or n.id = $2) order by n.posizione"
    )))
    .bind(albero)
    .bind(solo)
    .fetch_all(db)
    .await?;
    Ok(righe)
}

async fn un_nodo(stato: &Stato, chi: &Chi, albero: Uuid, id: Uuid) -> Esito<NodoAlbero> {
    let mut db = stato.db.acquire().await?;
    let a = self::albero(&mut db, albero).await?;
    let tipo = tipo_di(&mut db, &a.tipo).await?;
    let modello = stato.modello().await?;
    nodi(&mut db, &modello, Some(chi), &tipo, albero, Some(id), None).await?.pop().ok_or_else(|| Errore::NonTrovato("Il nodo non c'è".into()))
}

// ---------------------------------------------------------------------------------------------------------------
// I nodi
// ---------------------------------------------------------------------------------------------------------------

#[derive(sqlx::FromRow)]
struct Nodo {
    albero: Uuid,
    padre: Option<Uuid>,
    ordine: i32,
    percorso: Vec<Uuid>,
    chiuso: bool,
    collezione: String,
}

const NODO: &str = "select n.albero, n.padre, n.ordine, n.percorso, n.chiuso_il is not null as chiuso, e.collezione
                      from albero_nodo n join elemento e on e.id = n.elemento";

async fn nodo(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<Nodo> {
    sqlx::query_as(sqlx::AssertSqlSafe(format!("{NODO} where n.id = $1")))
        .bind(id)
        .fetch_optional(&mut **tx)
        .await?
        .ok_or_else(|| Errore::NonTrovato("Il nodo non c'è".into()))
}

/// Il padre di un nodo nuovo o spostato: nello stesso albero, aperto, di un gradino non più basso.
async fn esigi_padre(tx: &mut Transaction<'static, Postgres>, modello: &Modello, tipo: &TipoAlbero, albero: Uuid, padre: Uuid, figlio: &TipoDiNodo) -> Esito<Nodo> {
    let p = nodo(tx, padre).await.map_err(|_| Errore::regola("albero.padre", "Il padre non c'è"))?;
    if p.albero != albero {
        return Err(Errore::regola("albero.padre", "Il padre sta in un altro albero"));
    }
    if p.chiuso {
        return Err(Errore::regola("albero.chiuso", "Il padre è chiuso: sotto non si aggiunge niente"));
    }
    let gp = tipo.gradino(&p.collezione).map_or(u32::MAX, |t| t.gradino);
    if figlio.gradino < gp {
        let etichetta = |c: &str| modello.collezione(c).map(|c| c.etichetta.clone()).unwrap_or_else(|_| c.to_owned());
        return Err(Errore::regola(
            "albero.scala",
            format!("«{}» (gradino {}) non sta sotto «{}» (gradino {gp})", etichetta(&figlio.collezione), figlio.gradino, etichetta(&p.collezione)),
        ));
    }
    Ok(p)
}

/// Quanti fratelli ha (o avrebbe) un nodo sotto `padre`, lui escluso.
async fn fratelli(tx: &mut Transaction<'static, Postgres>, albero: Uuid, padre: Option<Uuid>, escluso: Option<Uuid>) -> Esito<i32> {
    let (n,): (i64,) = sqlx::query_as("select count(*) from albero_nodo where albero = $1 and padre is not distinct from $2 and id is distinct from $3")
        .bind(albero)
        .bind(padre)
        .bind(escluso)
        .fetch_one(&mut **tx)
        .await?;
    Ok(n as i32)
}

fn posto(chiesto: Option<i32>, fratelli: i32) -> Esito<i32> {
    match chiesto {
        None => Ok(fratelli + 1),
        Some(o) if (1..=fratelli + 1).contains(&o) => Ok(o),
        Some(_) => Err(Errore::campo("ordine", format!("Il posto va da 1 a {}", fratelli + 1))),
    }
}

/// Sposta di `di` i fratelli sotto `padre` dal posto `da` in giù; gli id spostati.
async fn scala_fratelli(tx: &mut Transaction<'static, Postgres>, albero: Uuid, padre: Option<Uuid>, da: i32, di: i32, escluso: Uuid) -> Esito<Vec<Uuid>> {
    let ids = sqlx::query_scalar("update albero_nodo set ordine = ordine + $4 where albero = $1 and padre is not distinct from $2 and ordine >= $3 and id <> $5 returning id")
        .bind(albero)
        .bind(padre)
        .bind(da)
        .bind(di)
        .bind(escluso)
        .fetch_all(&mut **tx)
        .await?;
    Ok(ids)
}

/// Ricalcola posizione, percorso e profondità dei nodi dati e dei loro sottoalberi, da padre e ordine. Un nodo può stare
/// sotto un altro dei dati (lo spostato sotto un fratello spostato): vale il calcolo partito più in alto, `passi`.
async fn ricalcola(tx: &mut Transaction<'static, Postgres>, radici: &[Uuid]) -> Esito<()> {
    if radici.is_empty() {
        return Ok(());
    }
    sqlx::query(
        "with recursive t (id, percorso, profondita, posizione, passi) as (
            select n.id, coalesce(p.percorso, '{}'::uuid[]) || n.id, coalesce(p.profondita + 1, 0),
                   coalesce(p.posizione || '.', '') || lpad(n.ordine::text, greatest(3, length(n.ordine::text)), '0'), 0
              from albero_nodo n left join albero_nodo p on p.id = n.padre where n.id = any($1)
            union all
            select n.id, t.percorso || n.id, t.profondita + 1, t.posizione || '.' || lpad(n.ordine::text, greatest(3, length(n.ordine::text)), '0'), t.passi + 1
              from albero_nodo n join t on n.padre = t.id
         )
         update albero_nodo a set percorso = t.percorso, profondita = t.profondita, posizione = t.posizione
           from (select distinct on (id) * from t order by id, passi desc) t
          where a.id = t.id and (a.percorso, a.profondita, a.posizione) is distinct from (t.percorso, t.profondita, t.posizione)",
    )
    .bind(radici)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// Quello che la storia tiene di un nodo: la posizione si ricava, non si scrive.
async fn foto(tx: &mut Transaction<'static, Postgres>, ids: &[Uuid]) -> Esito<HashMap<Uuid, Value>> {
    let righe: Vec<(Uuid, Value)> = sqlx::query_as(
        "select id, jsonb_build_object('albero', albero, 'padre', padre, 'elemento', elemento, 'codice', codice, 'ordine', ordine,
                'chiuso', chiuso_il is not null)
           from albero_nodo where id = any($1)",
    )
    .bind(ids)
    .fetch_all(&mut **tx)
    .await?;
    Ok(righe.into_iter().collect())
}

/// La storia dei nodi toccati, dalla foto di prima a quella di adesso.
async fn registra(lavoro: &mut Lavoro<'_>, prima: &HashMap<Uuid, Value>, ids: &[Uuid]) -> Esito<()> {
    let dopo = foto(lavoro.tx(), ids).await?;
    let mut visti = HashSet::new();
    for id in ids.iter().filter(|id| visti.insert(**id)) {
        lavoro.storia_risorsa("albero_nodo", &id.to_string(), prima.get(id), dopo.get(id)).await?;
    }
    Ok(())
}

fn codice_valido(s: &str) -> bool {
    !s.is_empty() && s.len() <= 40 && s.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
}

/// Un nodo nuovo, per un elemento che c'è già.
#[utoipa::path(post, path = "/api/alberi/{id}/nodi", tag = "alberi", operation_id = "alberiNodoCrea", params(("id" = Uuid, Path)),
    request_body = NuovoNodo,
    responses((status = 200, body = NodoAlbero), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn crea_nodo(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(n): Corpo<NuovoNodo>) -> Esito<Json<NodoAlbero>> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    let modello = stato.modello().await?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let nodo = aggiungi_nodo(&mut lavoro, &modello, &chi, id, n).await?;
    lavoro.chiudi().await?;
    un_nodo(&stato, &chi, id, nodo).await.map(Json)
}

/// Un nodo nuovo nel lavoro di chi lo chiede (anche una variazione del piano); il suo id. Si scrive nelle fasi
/// dell'esercizio che aprono `_alberi`.
pub async fn aggiungi_nodo(lavoro: &mut Lavoro<'_>, modello: &Modello, chi: &Chi, albero: Uuid, n: NuovoNodo) -> Esito<Uuid> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    let a = blocca(lavoro.tx(), albero).await?;
    esigi_fase(lavoro.tx(), a.esercizio).await?;
    let tipo = tipo_di(lavoro.tx(), &a.tipo).await?;
    let collezione: Option<(String,)> = sqlx::query_as("select collezione from elemento where id = $1 for share").bind(n.elemento).fetch_optional(&mut **lavoro.tx()).await?;
    let (collezione,) = collezione.ok_or_else(|| Errore::regola("albero.elemento", "L'elemento non c'è"))?;
    let c = modello.collezione(&collezione)?;
    let t = tipo.gradino(&collezione).ok_or_else(|| Errore::regola("albero.scala", format!("«{}» non sta sulla scala di «{}»", c.etichetta, tipo.etichetta)))?;
    let gia: Option<(String,)> = sqlx::query_as("select codice from albero_nodo where elemento = $1").bind(n.elemento).fetch_optional(&mut **lavoro.tx()).await?;
    if let Some((codice,)) = gia {
        return Err(Errore::regola("albero.elemento", format!("L'elemento sta già nel nodo {codice}")));
    }
    if c.campi.iter().any(|f| f.nome == ESERCIZIO) {
        let dati = lavoro.leggi_dati(n.elemento).await?.map(|(_, _, d)| d).unwrap_or_default();
        if esercizio_di(&dati) != Some(a.esercizio) {
            return Err(Errore::regola("albero.esercizio", "L'elemento è di un altro esercizio"));
        }
    }
    if let Some(p) = n.padre {
        esigi_padre(lavoro.tx(), modello, &tipo, albero, p, t).await?;
    }
    let codice = match n.codice.map(|s| s.trim().to_owned()) {
        Some(s) if !codice_valido(&s) => return Err(Errore::campo("codice", "Il codice è fatto di lettere, cifre, punti e trattini (al più 40)")),
        Some(s) => s,
        None => prossimo_codice(lavoro.tx(), albero, a.prossimo).await?,
    };
    let doppio: Option<(Uuid,)> = sqlx::query_as("select id from albero_nodo where albero = $1 and codice = $2").bind(albero).bind(&codice).fetch_optional(&mut **lavoro.tx()).await?;
    if doppio.is_some() {
        return Err(Errore::campo("codice", format!("Il codice {codice} c'è già in questo albero")));
    }
    let id = Uuid::new_v4();
    let quanti = fratelli(lavoro.tx(), albero, n.padre, None).await?;
    let ordine = posto(n.ordine, quanti)?;
    let mut toccati = sqlx::query_scalar("select id from albero_nodo where albero = $1 and padre is not distinct from $2 and ordine >= $3")
        .bind(albero)
        .bind(n.padre)
        .bind(ordine)
        .fetch_all(&mut **lavoro.tx())
        .await?;
    let prima = foto(lavoro.tx(), &toccati).await?;
    scala_fratelli(lavoro.tx(), albero, n.padre, ordine, 1, id).await?;
    sqlx::query("insert into albero_nodo (id, albero, padre, elemento, codice, ordine, posizione, percorso, profondita) values ($1, $2, $3, $4, $5, $6, '', '{}', 0)")
        .bind(id)
        .bind(albero)
        .bind(n.padre)
        .bind(n.elemento)
        .bind(&codice)
        .bind(ordine)
        .execute(&mut **lavoro.tx())
        .await?;
    toccati.push(id);
    ricalcola(lavoro.tx(), &toccati).await?;
    registra(lavoro, &prima, &toccati).await?;
    Ok(id)
}

/// Il prossimo codice libero dato dal server: `0001`, `0002`…
async fn prossimo_codice(tx: &mut Transaction<'static, Postgres>, albero: Uuid, mut n: i32) -> Esito<String> {
    loop {
        n += 1;
        let codice = format!("{n:04}");
        let preso: Option<(Uuid,)> = sqlx::query_as("select id from albero_nodo where albero = $1 and codice = $2").bind(albero).bind(&codice).fetch_optional(&mut **tx).await?;
        if preso.is_none() {
            sqlx::query("update albero set prossimo = $2 where id = $1").bind(albero).bind(n).execute(&mut **tx).await?;
            return Ok(codice);
        }
    }
}

fn esercizio_di(dati: &Map<String, Value>) -> Option<Uuid> {
    dati.get(ESERCIZIO).and_then(Value::as_str).and_then(|s| Uuid::parse_str(s).ok())
}

/// Sposta un nodo, col suo sottoalbero, sotto un altro padre o fra i suoi fratelli; le posizioni si ricalcolano.
#[utoipa::path(post, path = "/api/alberi/nodi/{nodo}/sposta", tag = "alberi", operation_id = "alberiNodoSposta", params(("nodo" = Uuid, Path)),
    request_body = SpostaNodo,
    responses((status = 200, body = NodoAlbero), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn sposta(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(s): Corpo<SpostaNodo>) -> Esito<Json<NodoAlbero>> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    let modello = stato.modello().await?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let albero = nodo(lavoro.tx(), id).await?.albero;
    let a = blocca(lavoro.tx(), albero).await?;
    esigi_fase(lavoro.tx(), a.esercizio).await?;
    let tipo = tipo_di(lavoro.tx(), &a.tipo).await?;
    let n = nodo(lavoro.tx(), id).await?;
    if n.chiuso {
        return Err(Errore::regola("albero.chiuso", "Il nodo è chiuso: non si sposta"));
    }
    if let Some(p) = s.padre {
        let t = tipo.gradino(&n.collezione).cloned().unwrap_or(TipoDiNodo { collezione: n.collezione.clone(), gradino: u32::MAX, titolo: campo_titolo(), riporta: vec![], indicatori: false, validazione: false });
        let p = esigi_padre(lavoro.tx(), &modello, &tipo, albero, p, &t).await?;
        if p.percorso.contains(&id) {
            return Err(Errore::regola("albero.ciclo", "Un nodo non va sotto se stesso o un suo discendente"));
        }
    }
    let ordine = posto(s.ordine, fratelli(lavoro.tx(), albero, s.padre, Some(id)).await?)?;
    let mut toccati: Vec<Uuid> = sqlx::query_scalar(
        "select id from albero_nodo where albero = $1 and id <> $5 and ((padre is not distinct from $2 and ordine > $3) or (padre is not distinct from $4 and ordine >= $6))",
    )
    .bind(albero)
    .bind(n.padre)
    .bind(n.ordine)
    .bind(s.padre)
    .bind(id)
    .bind(ordine)
    .fetch_all(&mut **lavoro.tx())
    .await?;
    toccati.push(id);
    let prima = foto(lavoro.tx(), &toccati).await?;
    // Esce dal posto di prima, poi entra in quello nuovo.
    scala_fratelli(lavoro.tx(), albero, n.padre, n.ordine + 1, -1, id).await?;
    scala_fratelli(lavoro.tx(), albero, s.padre, ordine, 1, id).await?;
    sqlx::query("update albero_nodo set padre = $2, ordine = $3 where id = $1").bind(id).bind(s.padre).bind(ordine).execute(&mut **lavoro.tx()).await?;
    ricalcola(lavoro.tx(), &toccati).await?;
    registra(&mut lavoro, &prima, &toccati).await?;
    lavoro.chiudi().await?;
    un_nodo(&stato, &chi, albero, id).await.map(Json)
}

/// Chiude un nodo e il suo sottoalbero: restano, con i loro elementi, ma non si spostano e sotto non si aggiunge niente.
#[utoipa::path(post, path = "/api/alberi/nodi/{nodo}/chiudi", tag = "alberi", operation_id = "alberiNodoChiudi", params(("nodo" = Uuid, Path)),
    responses((status = 200, body = NodoAlbero), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn chiudi(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>) -> Esito<Json<NodoAlbero>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let albero = chiudi_nodo(&mut lavoro, &chi, id).await?;
    lavoro.chiudi().await?;
    un_nodo(&stato, &chi, albero, id).await.map(Json)
}

/// La chiusura di un nodo e del suo sottoalbero nel lavoro di chi la chiede; l'albero del nodo.
pub async fn chiudi_nodo(lavoro: &mut Lavoro<'_>, chi: &Chi, id: Uuid) -> Esito<Uuid> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    let albero = nodo(lavoro.tx(), id).await?.albero;
    let a = blocca(lavoro.tx(), albero).await?;
    esigi_fase(lavoro.tx(), a.esercizio).await?;
    if nodo(lavoro.tx(), id).await?.chiuso {
        return Err(Errore::regola("albero.chiuso", "Il nodo è già chiuso"));
    }
    let toccati: Vec<Uuid> = sqlx::query_scalar("select id from albero_nodo where percorso @> array[$1::uuid] and chiuso_il is null")
        .bind(id)
        .fetch_all(&mut **lavoro.tx())
        .await?;
    let prima = foto(lavoro.tx(), &toccati).await?;
    sqlx::query("update albero_nodo set chiuso_il = now() where id = any($1)").bind(&toccati).execute(&mut **lavoro.tx()).await?;
    registra(lavoro, &prima, &toccati).await?;
    Ok(albero)
}

/// I nodi si scrivono nelle fasi dell'esercizio che aprono `_alberi` (dove nessuna fase lo elenca, sempre).
async fn esigi_fase(tx: &mut Transaction<'static, Postgres>, esercizio: Uuid) -> Esito<()> {
    ordito_ente::Calendario::default().esigi_risorsa(tx, RISORSA, ETICHETTA, esercizio).await
}

/// Riporta l'albero in un esercizio nuovo: i nodi aperti, con gli stessi codici interni, ciascuno con un elemento nuovo
/// che ha i campi che il tipo riporta. Le copie non sono legate all'anno prima.
#[utoipa::path(post, path = "/api/alberi/{id}/riporta", tag = "alberi", operation_id = "alberiRiporta", params(("id" = Uuid, Path)),
    request_body = RiportoAlbero,
    responses((status = 200, body = AlberoDiEsercizio), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn riporta(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(r): Corpo<RiportoAlbero>) -> Esito<Json<AlberoDiEsercizio>> {
    chi.ruolo.esigi(Azione::Creare, RISORSA, ETICHETTA)?;
    let modello = stato.modello().await?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, Some("riporto all'esercizio nuovo")).await?;
    let a = blocca(lavoro.tx(), id).await?;
    if a.esercizio == r.esercizio {
        return Err(Errore::regola("albero.esercizio", "L'albero è già di questo esercizio"));
    }
    let tipo = tipo_di(lavoro.tx(), &a.tipo).await?;
    let nuovo = nuovo_albero(&mut lavoro, &a.tipo, r.esercizio, a.prossimo).await?;
    let aperti: Vec<(Option<Uuid>, Uuid, Uuid, String, String)> = sqlx::query_as(
        "select n.padre, n.id, n.elemento, n.codice, e.collezione from albero_nodo n join elemento e on e.id = n.elemento
          where n.albero = $1 and n.chiuso_il is null order by n.posizione",
    )
    .bind(id)
    .fetch_all(&mut **lavoro.tx())
    .await?;
    let mut copie: HashMap<Uuid, Uuid> = HashMap::new();
    let mut posti: HashMap<Option<Uuid>, i32> = HashMap::new();
    let mut radici = Vec::new();
    for (padre, vecchio, elemento, codice, collezione) in aperti {
        let c = modello.collezione(&collezione)?;
        chi.ruolo.esigi(Azione::Creare, &c.nome, &c.etichetta)?;
        let dati = dati_riportati(&mut lavoro, c, tipo.gradino(&collezione), elemento, r.esercizio).await?;
        ordito_dati::regole::esigi(&stato, lavoro.tx(), &modello, c, &chi, None, None, &dati).await?;
        let iniziale = ordito_dati::stati::iniziale(&modello, c, None)?;
        let copia = ordito_dati::elementi::inserisci(&mut lavoro, &chi, c, iniziale.as_deref(), &dati, None, Some("riporto")).await?;
        // Le posizioni si ricalcolano alla fine, dalle radici: i padri aperti vengono prima dei figli.
        let padre = padre.and_then(|p| copie.get(&p).copied());
        let ordine = posti.entry(padre).or_insert(0);
        *ordine += 1;
        let nodo = Uuid::new_v4();
        sqlx::query("insert into albero_nodo (id, albero, padre, elemento, codice, ordine, posizione, percorso, profondita) values ($1, $2, $3, $4, $5, $6, '', '{}', 0)")
            .bind(nodo)
            .bind(nuovo)
            .bind(padre)
            .bind(copia)
            .bind(&codice)
            .bind(*ordine)
            .execute(&mut **lavoro.tx())
            .await?;
        copie.insert(vecchio, nodo);
        if padre.is_none() {
            radici.push(nodo);
        }
    }
    ricalcola(lavoro.tx(), &radici).await?;
    let nati: Vec<Uuid> = copie.into_values().collect();
    registra(&mut lavoro, &HashMap::new(), &nati).await?;
    lavoro.chiudi().await?;
    albero(&mut *stato.db.acquire().await?, nuovo).await.map(Json)
}

/// I dati dell'elemento nuovo: i campi che il tipo riporta, e l'esercizio nuovo se la collezione ce l'ha.
async fn dati_riportati(lavoro: &mut Lavoro<'_>, c: &Collezione, t: Option<&TipoDiNodo>, elemento: Uuid, esercizio: Uuid) -> Esito<Map<String, Value>> {
    let (_, _, vecchi) = lavoro.leggi_dati(elemento).await?.ok_or_else(|| Errore::NonTrovato("L'elemento di un nodo non c'è".into()))?;
    let mut dati: Map<String, Value> = t
        .map(|t| t.riporta.iter().filter_map(|k| vecchi.get(k).map(|v| (k.clone(), v.clone()))).collect())
        .unwrap_or_default();
    if c.campi.iter().any(|f| f.nome == ESERCIZIO) {
        dati.insert(ESERCIZIO.into(), Value::String(esercizio.to_string()));
    }
    Ok(dati)
}

/// Un nodo come lo vede chi ci attacca altro (il piano): il suo albero, l'esercizio, se è chiuso, il tipo di nodo.
#[derive(Debug, Clone)]
pub struct NodoDiEsercizio {
    pub id: Uuid,
    pub albero: Uuid,
    pub esercizio: Uuid,
    pub codice: String,
    pub chiuso: bool,
    /// Senza, se la collezione dell'elemento non sta più sulla scala.
    pub tipo: Option<TipoDiNodo>,
}

/// Il nodo `id`, se c'è.
pub async fn nodo_di_esercizio(db: &mut PgConnection, id: Uuid) -> Esito<Option<NodoDiEsercizio>> {
    let r: Option<(Uuid, Uuid, String, bool, String, String)> = sqlx::query_as(
        "select n.albero, a.esercizio, n.codice, n.chiuso_il is not null, a.tipo, e.collezione
           from albero_nodo n join albero a on a.id = n.albero join elemento e on e.id = n.elemento where n.id = $1",
    )
    .bind(id)
    .fetch_optional(&mut *db)
    .await?;
    let Some((albero, esercizio, codice, chiuso, tipo, collezione)) = r else { return Ok(None) };
    let tipo = tipo_di(db, &tipo).await?.gradino(&collezione).cloned();
    Ok(Some(NodoDiEsercizio { id, albero, esercizio, codice, chiuso, tipo }))
}

/// I nodi di un albero coi titoli (`lingua` per quelli tradotti), per chi ci mostra altro. Con `chi`, i titoli delle
/// sole collezioni che legge, come nella lettura dell'albero; senza, tutti: chi chiama ha già deciso che può vederli
/// (la scheda di valutazione, per i suoi obiettivi).
pub async fn nodi_coi_titoli(db: &mut PgConnection, modello: &Modello, chi: Option<&Chi>, albero: Uuid, lingua: Option<&str>) -> Esito<Vec<NodoAlbero>> {
    let a = self::albero(&mut *db, albero).await?;
    let tipo = tipo_di(&mut *db, &a.tipo).await?;
    nodi(db, modello, chi, &tipo, albero, None, lingua).await
}

/// L'albero `id`: tipo ed esercizio.
pub async fn albero_di_esercizio(db: &mut PgConnection, id: Uuid) -> Esito<AlberoDiEsercizio> {
    albero(db, id).await
}

// ---------------------------------------------------------------------------------------------------------------
// Le regole sugli elementi
// ---------------------------------------------------------------------------------------------------------------

/// Le regole degli alberi sugli elementi del motore: l'elemento di un nodo non si elimina (si chiude il nodo) e non
/// passa a un altro esercizio. 409, col perché.
pub struct RegoleAlbero;

async fn nodo_di(db: &mut PgConnection, elemento: Uuid) -> Esito<Option<(String, Uuid)>> {
    Ok(sqlx::query_as("select n.codice, a.esercizio from albero_nodo n join albero a on a.id = n.albero where n.elemento = $1")
        .bind(elemento)
        .fetch_optional(db)
        .await?)
}

impl Regole for RegoleAlbero {
    fn controlla<'a>(
        &'a self,
        db: &'a mut PgConnection,
        _: &'a Modello,
        c: &'a Collezione,
        _: &'a Chi,
        _: Option<&'a Transizione>,
        id: Option<Uuid>,
        dati: &'a Map<String, Value>,
    ) -> Futuro<'a, Esito<()>> {
        Box::pin(async move {
            let Some(id) = id else { return Ok(()) };
            if !dati.contains_key(ESERCIZIO) || !c.campi.iter().any(|f| f.nome == ESERCIZIO) {
                return Ok(());
            }
            match nodo_di(db, id).await? {
                Some((codice, esercizio)) if esercizio_di(dati) != Some(esercizio) => Err(Errore::Conflitto(format!(
                    "«{}» sta nel nodo {codice} dell'albero del suo esercizio: non passa a un altro",
                    c.singolare.as_deref().unwrap_or(&c.etichetta)
                ))),
                _ => Ok(()),
            }
        })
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
            match nodo_di(db, id).await? {
                Some((codice, _)) => Err(Errore::Conflitto(format!(
                    "«{}» sta nel nodo {codice} di un albero: il nodo si chiude, l'elemento non si elimina",
                    c.singolare.as_deref().unwrap_or(&c.etichetta)
                ))),
                None => Ok(()),
            }
        })
    }
}
