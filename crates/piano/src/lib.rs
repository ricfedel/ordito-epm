//! Il piano di EPM (R2a, `PIANO.md` §4): indicatori sui nodi degli alberi, valori per periodo con il loro stato,
//! consuntivazione.
//!
//! - **Dove**: un indicatore sta su un nodo aperto la cui collezione, sulla scala del tipo d'albero, porta indicatori
//!   (`indicatori`); se la scala chiede anche la `validazione`, i valori passano dalla proposta e dalla validazione.
//! - **L'indicatore** ha codice (unico nel nodo, scelto o dato dal server), nome, unità, andamento (crescente,
//!   decrescente, stabile), periodicità (annuale, semestrale, trimestrale, mensile), decimali, base e tolleranza. Ha un
//!   valore per periodo dell'anno, nato vuoto con lui; la periodicità cambia solo finché i valori sono vuoti.
//! - **Il valore** ha target, consuntivo e motivazione, arrotondati ai decimali. Lo scostamento si calcola secondo
//!   l'andamento (positivo è meglio); fuori target vuol dire oltre la tolleranza dalla parte sbagliata, e allora la
//!   motivazione è obbligatoria per proporre (o per scrivere, dove non c'è validazione).
//! - **Lo stato sul valore**, con le transizioni tutte in [`transita`]: proponi (da in lavorazione o respinto), valida
//!   e respingi (da proposto; respingere vuole il motivo). Un valore riscritto torna in lavorazione; dove non c'è
//!   validazione un valore scritto è validato.
//! - **Quando e chi**: i target e le definizioni si scrivono nelle fasi che aprono `_target`, i consuntivi in quelle che
//!   aprono `_consuntivi` (il calendario di `ordito-ente`); la risorsa `_piano` dei ruoli (leggere, modificare,
//!   promuovere per validare e respingere), anche nel profilo dell'esercizio per chi non è amministratore.
//! - **La storia**: ogni scrittura è un `Lavoro`, con le righe `indicatore` e `valore` (`<indicatore>:<periodo>`).
//! - **Il riporto**: gli indicatori aperti passano all'albero dell'esercizio nuovo, sui nodi con lo stesso codice
//!   interno, con la base presa dall'ultimo consuntivo.

use std::collections::HashMap;

use axum::Json;
use axum::extract::{Path, State};
use ordito_albero::{NodoDiEsercizio, TipoDiNodo};
use ordito_base::Chi;
use ordito_base::errore::{Corpo, Errore, Esito};
use ordito_base::permessi::Azione;
use ordito_dati::Stato;
use ordito_dati::storia::{Lavoro, Motivo};
use ordito_ente::{Calendario, Persone};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::migrate::Migrator;
use sqlx::{PgConnection, Postgres, Transaction};
use utoipa::ToSchema;
use utoipa_axum::router::OpenApiRouter;
use utoipa_axum::routes;
use uuid::Uuid;

/// La risorsa dei ruoli che dà il piano.
pub const RISORSA: &str = "_piano";
pub const ETICHETTA: &str = "Piano";
/// Le risorse del calendario: le fasi le aprono elencandole.
pub const TARGET: &str = "_target";
pub const CONSUNTIVI: &str = "_consuntivi";

pub fn migrazioni(schema: &'static str) -> Migrator {
    ordito_base::avvio::migrazioni_del_prodotto(sqlx::migrate!("./migrations"), schema, "piano")
}

mod raggiungimento;
pub use raggiungimento::{RaggiungimentoDelPiano, RaggiungimentoDiUnaVoce, dell_albero as raggiungimento_dell_albero};
mod storia;
mod variazioni;

pub fn rotte() -> OpenApiRouter<Stato> {
    OpenApiRouter::new()
        .merge(storia::rotte())
        .merge(variazioni::rotte())
        .merge(raggiungimento::rotte())
        .routes(routes!(del_nodo, crea))
        .routes(routes!(modifica))
        .routes(routes!(chiudi))
        .routes(routes!(scrivi_valore))
        .routes(routes!(transita_valore))
        .routes(routes!(dell_albero))
        .routes(routes!(riporta))
}

// ---------------------------------------------------------------------------------------------------------------
// Il contratto
// ---------------------------------------------------------------------------------------------------------------

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum Andamento {
    /// Più alto è meglio.
    Crescente,
    /// Più basso è meglio.
    Decrescente,
    /// Più vicino al target è meglio.
    Stabile,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum Periodicita {
    Annuale,
    Semestrale,
    Trimestrale,
    Mensile,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum StatoDelValore {
    InLavorazione,
    Proposto,
    Validato,
    Respinto,
}

impl Andamento {
    fn testo(self) -> &'static str {
        match self {
            Andamento::Crescente => "crescente",
            Andamento::Decrescente => "decrescente",
            Andamento::Stabile => "stabile",
        }
    }
    fn da(s: &str) -> Andamento {
        match s {
            "decrescente" => Andamento::Decrescente,
            "stabile" => Andamento::Stabile,
            _ => Andamento::Crescente,
        }
    }
}

impl Periodicita {
    fn testo(self) -> &'static str {
        match self {
            Periodicita::Annuale => "annuale",
            Periodicita::Semestrale => "semestrale",
            Periodicita::Trimestrale => "trimestrale",
            Periodicita::Mensile => "mensile",
        }
    }
    pub(crate) fn da(s: &str) -> Periodicita {
        match s {
            "semestrale" => Periodicita::Semestrale,
            "trimestrale" => Periodicita::Trimestrale,
            "mensile" => Periodicita::Mensile,
            _ => Periodicita::Annuale,
        }
    }
    /// Quanti periodi ha l'anno.
    pub fn periodi(self) -> i16 {
        match self {
            Periodicita::Annuale => 1,
            Periodicita::Semestrale => 2,
            Periodicita::Trimestrale => 4,
            Periodicita::Mensile => 12,
        }
    }
    pub fn etichetta(self, periodo: i16) -> String {
        const MESI: [&str; 12] = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"];
        match self {
            Periodicita::Annuale => "Anno".into(),
            Periodicita::Semestrale => format!("{periodo}° semestre"),
            Periodicita::Trimestrale => format!("{periodo}° trimestre"),
            Periodicita::Mensile => MESI.get((periodo - 1) as usize).copied().unwrap_or("?").into(),
        }
    }
}

impl StatoDelValore {
    fn testo(self) -> &'static str {
        match self {
            StatoDelValore::InLavorazione => "in_lavorazione",
            StatoDelValore::Proposto => "proposto",
            StatoDelValore::Validato => "validato",
            StatoDelValore::Respinto => "respinto",
        }
    }
    fn da(s: &str) -> StatoDelValore {
        match s {
            "proposto" => StatoDelValore::Proposto,
            "validato" => StatoDelValore::Validato,
            "respinto" => StatoDelValore::Respinto,
            _ => StatoDelValore::InLavorazione,
        }
    }
}

/// Un indicatore con i valori dei suoi periodi.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct IndicatoreDelPiano {
    pub id: Uuid,
    pub nodo: Uuid,
    pub codice: String,
    pub nome: String,
    pub unita: String,
    pub andamento: Andamento,
    pub periodicita: Periodicita,
    pub decimali: i16,
    pub base: Option<f64>,
    pub tolleranza: f64,
    /// Il peso nel raggiungimento del nodo.
    pub peso: f64,
    pub ordine: i32,
    pub chiuso: bool,
    /// I valori passano dalla proposta e dalla validazione.
    pub validazione: bool,
    pub valori: Vec<ValoreDelPeriodo>,
}

/// Il valore di un indicatore in un periodo.
#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ValoreDelPeriodo {
    pub periodo: i16,
    pub etichetta: String,
    pub target: Option<f64>,
    pub consuntivo: Option<f64>,
    /// Secondo l'andamento: positivo è meglio del target. Con target e consuntivo.
    pub scostamento: Option<f64>,
    pub fuori_target: bool,
    pub motivazione: Option<String>,
    pub stato: StatoDelValore,
    /// Perché è stato respinto.
    pub motivo: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct NuovoIndicatore {
    /// Senza, lo dà il server: `I1`, `I2`…
    pub codice: Option<String>,
    pub nome: String,
    #[serde(default)]
    pub unita: String,
    pub andamento: Andamento,
    pub periodicita: Periodicita,
    #[serde(default)]
    pub decimali: i16,
    pub base: Option<f64>,
    #[serde(default)]
    pub tolleranza: f64,
    /// Il peso nel raggiungimento del nodo; senza, 1.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub peso: Option<f64>,
}

/// Quello che cambia di un indicatore; ciò che manca resta com'è.
#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ModificaIndicatore {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub nome: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub unita: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub andamento: Option<Andamento>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub periodicita: Option<Periodicita>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub decimali: Option<i16>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub base: Option<f64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub tolleranza: Option<f64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub peso: Option<f64>,
}

/// Il valore di un periodo, per intero: ciò che manca diventa vuoto.
#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ScritturaValore {
    pub target: Option<f64>,
    pub consuntivo: Option<f64>,
    pub motivazione: Option<String>,
}

#[derive(Debug, Default, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TransizioneValore {
    /// Per respingere, obbligatorio.
    pub motivo: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RiportoPiano {
    /// L'albero di prima.
    pub da: Uuid,
    /// L'albero dell'esercizio nuovo, dello stesso tipo.
    pub a: Uuid,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PianoRiportato {
    pub indicatori: i64,
}

// ---------------------------------------------------------------------------------------------------------------
// I conti
// ---------------------------------------------------------------------------------------------------------------

fn arrotonda(x: f64, decimali: i16) -> f64 {
    let f = 10f64.powi(decimali.into());
    (x * f).round() / f
}

/// Lo scostamento (positivo è meglio) e se il consuntivo è fuori target, oltre la tolleranza.
pub fn scostamento(andamento: Andamento, target: f64, consuntivo: f64, tolleranza: f64, decimali: i16) -> (f64, bool) {
    let (s, fuori) = match andamento {
        Andamento::Crescente => (consuntivo - target, consuntivo < target - tolleranza),
        Andamento::Decrescente => (target - consuntivo, consuntivo > target + tolleranza),
        Andamento::Stabile => (-(consuntivo - target).abs(), (consuntivo - target).abs() > tolleranza),
    };
    (arrotonda(s, decimali), fuori)
}

// ---------------------------------------------------------------------------------------------------------------
// La lettura
// ---------------------------------------------------------------------------------------------------------------

#[derive(sqlx::FromRow)]
pub(crate) struct RigaIndicatore {
    pub(crate) id: Uuid,
    pub(crate) nodo: Uuid,
    pub(crate) codice: String,
    pub(crate) nome: String,
    pub(crate) unita: String,
    pub(crate) andamento: String,
    pub(crate) periodicita: String,
    pub(crate) decimali: i16,
    pub(crate) base: Option<f64>,
    pub(crate) tolleranza: f64,
    pub(crate) peso: f64,
    pub(crate) ordine: i32,
    pub(crate) chiuso: bool,
}

const INDICATORE: &str = "select i.id, i.nodo, i.codice, i.nome, i.unita, i.andamento, i.periodicita, i.decimali, i.base::float8 as base,
                                 i.tolleranza::float8 as tolleranza, i.peso::float8 as peso, i.ordine, i.chiuso_il is not null as chiuso
                            from indicatore i join albero_nodo n on n.id = i.nodo";

/// Gli indicatori scelti da `dove` (sugli alias `i` e `n`), coi valori: due query.
async fn indicatori(db: &mut PgConnection, dove: &str, id: Uuid) -> Esito<Vec<IndicatoreDelPiano>> {
    let righe: Vec<RigaIndicatore> =
        sqlx::query_as(sqlx::AssertSqlSafe(format!("{INDICATORE} where {dove} order by n.posizione, i.ordine"))).bind(id).fetch_all(&mut *db).await?;
    if righe.is_empty() {
        return Ok(Vec::new());
    }
    let ids: Vec<Uuid> = righe.iter().map(|r| r.id).collect();
    let valori: Vec<RigaValore> = sqlx::query_as(
        "select indicatore, periodo, target::float8, consuntivo::float8, motivazione, stato, motivo from valore where indicatore = any($1) order by indicatore, periodo",
    )
    .bind(&ids)
    .fetch_all(&mut *db)
    .await?;
    componi(db, righe, valori).await
}

/// Un valore come si legge: indicatore, periodo, target, consuntivo, motivazione, stato, motivo.
pub(crate) type RigaValore = (Uuid, i16, Option<f64>, Option<f64>, Option<String>, String, Option<String>);

/// Gli indicatori dalle loro righe e da quelle dei valori, nell'ordine delle righe: di oggi o di una revisione.
pub(crate) async fn componi(db: &mut PgConnection, righe: Vec<RigaIndicatore>, valori: Vec<RigaValore>) -> Esito<Vec<IndicatoreDelPiano>> {
    let mut per: HashMap<Uuid, Vec<RigaValore>> = HashMap::new();
    for v in valori {
        per.entry(v.0).or_default().push(v);
    }
    // La validazione dipende dal tipo di nodo: una lettura per nodo diverso, di solito pochi tipi.
    let mut validazione: HashMap<Uuid, bool> = HashMap::new();
    for r in &righe {
        if let std::collections::hash_map::Entry::Vacant(e) = validazione.entry(r.nodo) {
            let n = ordito_albero::nodo_di_esercizio(&mut *db, r.nodo).await?;
            e.insert(n.and_then(|n| n.tipo).is_some_and(|t| t.validazione));
        }
    }
    Ok(righe
        .into_iter()
        .map(|r| {
            let (andamento, periodicita) = (Andamento::da(&r.andamento), Periodicita::da(&r.periodicita));
            let valori = per
                .remove(&r.id)
                .unwrap_or_default()
                .into_iter()
                .map(|(_, periodo, target, consuntivo, motivazione, stato, motivo)| {
                    let s = match (target, consuntivo) {
                        (Some(t), Some(c)) => Some(scostamento(andamento, t, c, r.tolleranza, r.decimali)),
                        _ => None,
                    };
                    ValoreDelPeriodo {
                        periodo,
                        etichetta: periodicita.etichetta(periodo),
                        target,
                        consuntivo,
                        scostamento: s.map(|s| s.0),
                        fuori_target: s.is_some_and(|s| s.1),
                        motivazione,
                        stato: StatoDelValore::da(&stato),
                        motivo,
                    }
                })
                .collect();
            IndicatoreDelPiano {
                id: r.id,
                nodo: r.nodo,
                codice: r.codice,
                nome: r.nome,
                unita: r.unita,
                andamento,
                periodicita,
                decimali: r.decimali,
                base: r.base,
                tolleranza: r.tolleranza,
                peso: r.peso,
                ordine: r.ordine,
                chiuso: r.chiuso,
                validazione: validazione.get(&r.nodo).copied().unwrap_or(false),
                valori,
            }
        })
        .collect())
}

/// Un indicatore coi suoi valori, per chi lo mostra altrove (l'assistente).
pub async fn indicatore_del_piano(db: &mut PgConnection, id: Uuid) -> Esito<IndicatoreDelPiano> {
    uno(db, id).await
}

/// Gli indicatori dei nodi di un albero coi loro valori, per chi li mostra altrove (l'assistente).
pub async fn indicatori_dell_albero(db: &mut PgConnection, albero: Uuid) -> Esito<Vec<IndicatoreDelPiano>> {
    indicatori(db, "n.albero = $1", albero).await
}

async fn uno(db: &mut PgConnection, id: Uuid) -> Esito<IndicatoreDelPiano> {
    indicatori(db, "i.id = $1", id).await?.pop().ok_or_else(|| Errore::NonTrovato("L'indicatore non c'è".into()))
}

/// Gli indicatori di un nodo, coi valori.
#[utoipa::path(get, path = "/api/piano/nodi/{nodo}/indicatori", tag = "piano", operation_id = "pianoIndicatori", params(("nodo" = Uuid, Path)),
    responses((status = 200, body = Vec<IndicatoreDelPiano>), (status = 403, body = ordito_base::errore::ProblemDetail)))]
async fn del_nodo(State(stato): State<Stato>, chi: Chi, Path(nodo): Path<Uuid>) -> Esito<Json<Vec<IndicatoreDelPiano>>> {
    chi.ruolo.esigi(Azione::Leggere, RISORSA, ETICHETTA)?;
    Ok(Json(indicatori(&mut *stato.db.acquire().await?, "i.nodo = $1", nodo).await?))
}

/// Tutti gli indicatori di un albero coi valori, nell'ordine dei nodi: la consuntivazione.
#[utoipa::path(get, path = "/api/piano/alberi/{albero}", tag = "piano", operation_id = "pianoDellAlbero", params(("albero" = Uuid, Path)),
    responses((status = 200, body = Vec<IndicatoreDelPiano>), (status = 403, body = ordito_base::errore::ProblemDetail)))]
async fn dell_albero(State(stato): State<Stato>, chi: Chi, Path(albero): Path<Uuid>) -> Esito<Json<Vec<IndicatoreDelPiano>>> {
    chi.ruolo.esigi(Azione::Leggere, RISORSA, ETICHETTA)?;
    Ok(Json(indicatori(&mut *stato.db.acquire().await?, "n.albero = $1", albero).await?))
}

// ---------------------------------------------------------------------------------------------------------------
// Quando e chi
// ---------------------------------------------------------------------------------------------------------------

/// Il nodo di un indicatore che si scrive: c'è, è aperto, porta indicatori.
async fn nodo_aperto(tx: &mut Transaction<'static, Postgres>, nodo: Uuid) -> Esito<(NodoDiEsercizio, TipoDiNodo)> {
    // Il nodo resta com'è fino alla fine: chi lo chiude aspetta.
    sqlx::query("select 1 from albero_nodo where id = $1 for share").bind(nodo).execute(&mut **tx).await?;
    let n = ordito_albero::nodo_di_esercizio(tx, nodo).await?.ok_or_else(|| Errore::NonTrovato("Il nodo non c'è".into()))?;
    if n.chiuso {
        return Err(Errore::regola("piano.chiuso", format!("Il nodo {} è chiuso: i suoi indicatori non si scrivono", n.codice)));
    }
    match n.tipo.clone() {
        Some(t) if t.indicatori => Ok((n, t)),
        _ => Err(Errore::regola("piano.scala", format!("Il nodo {} non porta indicatori", n.codice))),
    }
}

/// La scrittura passa dal calendario (la fase che apre la risorsa) e dal profilo dell'esercizio.
async fn esigi_quando_e_chi(tx: &mut Transaction<'static, Postgres>, chi: &Chi, esercizio: Uuid, risorse: &[&str], azione: Azione) -> Esito<()> {
    for r in risorse {
        let etichetta = if *r == TARGET { "Target del piano" } else { "Consuntivi del piano" };
        Calendario::default().esigi_risorsa(tx, r, etichetta, esercizio).await?;
    }
    Persone::esigi_su_risorsa(tx, chi, esercizio, RISORSA, ETICHETTA, azione).await
}

async fn foto_indicatore(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<Option<Value>> {
    Ok(sqlx::query_scalar(
        "select jsonb_build_object('nodo', nodo, 'codice', codice, 'nome', nome, 'unita', unita, 'andamento', andamento, 'periodicita', periodicita,
                'decimali', decimali, 'base', base, 'tolleranza', tolleranza, 'peso', peso, 'chiuso', chiuso_il is not null)
           from indicatore where id = $1",
    )
    .bind(id)
    .fetch_optional(&mut **tx)
    .await?)
}

async fn foto_valore(tx: &mut Transaction<'static, Postgres>, id: Uuid, periodo: i16) -> Esito<Option<Value>> {
    Ok(sqlx::query_scalar(
        "select jsonb_build_object('target', target, 'consuntivo', consuntivo, 'motivazione', motivazione, 'stato', stato, 'motivo', motivo)
           from valore where indicatore = $1 and periodo = $2",
    )
    .bind(id)
    .bind(periodo)
    .fetch_optional(&mut **tx)
    .await?)
}

// ---------------------------------------------------------------------------------------------------------------
// Gli indicatori
// ---------------------------------------------------------------------------------------------------------------

fn codice_valido(s: &str) -> bool {
    !s.is_empty() && s.len() <= 40 && s.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
}

fn esigi_peso(peso: Option<f64>) -> Esito<()> {
    if peso.is_some_and(|p| !(p.is_finite() && p >= 0.0)) {
        return Err(Errore::campo("peso", "Il peso non è negativo"));
    }
    Ok(())
}

fn esigi_numeri(decimali: i16, tolleranza: f64) -> Esito<()> {
    if !(0..=6).contains(&decimali) {
        return Err(Errore::campo("decimali", "I decimali vanno da 0 a 6"));
    }
    if !(tolleranza.is_finite() && tolleranza >= 0.0) {
        return Err(Errore::campo("tolleranza", "La tolleranza non è negativa"));
    }
    Ok(())
}

/// Un indicatore nuovo su un nodo, con un valore vuoto per periodo.
#[utoipa::path(post, path = "/api/piano/nodi/{nodo}/indicatori", tag = "piano", operation_id = "pianoIndicatoreCrea", params(("nodo" = Uuid, Path)),
    request_body = NuovoIndicatore,
    responses((status = 200, body = IndicatoreDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn crea(State(stato): State<Stato>, chi: Chi, Path(nodo): Path<Uuid>, Corpo(n): Corpo<NuovoIndicatore>) -> Esito<Json<IndicatoreDelPiano>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let id = crea_in(&mut lavoro, &chi, nodo, n).await?;
    lavoro.chiudi().await?;
    uno(&mut *stato.db.acquire().await?, id).await.map(Json)
}

/// Un indicatore nuovo nel lavoro di chi lo chiede (anche una variazione); il suo id.
pub(crate) async fn crea_in(lavoro: &mut Lavoro<'_>, chi: &Chi, nodo: Uuid, n: NuovoIndicatore) -> Esito<Uuid> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    if n.nome.trim().is_empty() {
        return Err(Errore::campo("nome", "Manca il nome"));
    }
    esigi_numeri(n.decimali, n.tolleranza)?;
    esigi_peso(n.peso)?;
    let (nd, _) = nodo_aperto(lavoro.tx(), nodo).await?;
    esigi_quando_e_chi(lavoro.tx(), chi, nd.esercizio, &[TARGET], Azione::Modificare).await?;
    // Gli indicatori di uno stesso nodo nascono in fila.
    sqlx::query("select 1 from albero_nodo where id = $1 for update").bind(nodo).execute(&mut **lavoro.tx()).await?;
    let (quanti,): (i64,) = sqlx::query_as("select count(*) from indicatore where nodo = $1").bind(nodo).fetch_one(&mut **lavoro.tx()).await?;
    let codice = match n.codice.map(|c| c.trim().to_owned()) {
        Some(c) if !codice_valido(&c) => return Err(Errore::campo("codice", "Il codice è fatto di lettere, cifre, punti e trattini (al più 40)")),
        Some(c) => c,
        None => {
            let mut k = quanti + 1;
            loop {
                let c = format!("I{k}");
                let preso: Option<(Uuid,)> = sqlx::query_as("select id from indicatore where nodo = $1 and codice = $2").bind(nodo).bind(&c).fetch_optional(&mut **lavoro.tx()).await?;
                if preso.is_none() {
                    break c;
                }
                k += 1;
            }
        }
    };
    let doppio: Option<(Uuid,)> = sqlx::query_as("select id from indicatore where nodo = $1 and codice = $2").bind(nodo).bind(&codice).fetch_optional(&mut **lavoro.tx()).await?;
    if doppio.is_some() {
        return Err(Errore::campo("codice", format!("Il codice {codice} c'è già su questo nodo")));
    }
    let id = Uuid::new_v4();
    sqlx::query(
        "insert into indicatore (id, nodo, codice, nome, unita, andamento, periodicita, decimali, base, tolleranza, ordine, peso)
         values ($1, $2, $3, $4, $5, $6, $7, $8, round($9::numeric, $8), $10, $11, coalesce($12, 1))",
    )
    .bind(id)
    .bind(nodo)
    .bind(&codice)
    .bind(n.nome.trim())
    .bind(n.unita.trim())
    .bind(n.andamento.testo())
    .bind(n.periodicita.testo())
    .bind(n.decimali)
    .bind(n.base)
    .bind(n.tolleranza)
    .bind(quanti as i32 + 1)
    .bind(n.peso)
    .execute(&mut **lavoro.tx())
    .await?;
    nascono_i_valori(lavoro.tx(), id, n.periodicita).await?;
    let dopo = foto_indicatore(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("indicatore", &id.to_string(), None, dopo.as_ref()).await?;
    Ok(id)
}

async fn nascono_i_valori(tx: &mut Transaction<'static, Postgres>, id: Uuid, p: Periodicita) -> Esito<()> {
    sqlx::query("insert into valore (indicatore, periodo) select $1, g from generate_series(1, $2::int) g").bind(id).bind(i32::from(p.periodi())).execute(&mut **tx).await?;
    Ok(())
}

/// Blocca l'indicatore fino alla fine del lavoro e ne dà il nodo e la periodicità.
async fn blocca(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<(Uuid, bool, Periodicita)> {
    let r: Option<(Uuid, bool, String)> = sqlx::query_as("select nodo, chiuso_il is not null, periodicita from indicatore where id = $1 for update")
        .bind(id)
        .fetch_optional(&mut **tx)
        .await?;
    let (nodo, chiuso, p) = r.ok_or_else(|| Errore::NonTrovato("L'indicatore non c'è".into()))?;
    Ok((nodo, chiuso, Periodicita::da(&p)))
}

/// Cambia la definizione di un indicatore. La periodicità cambia solo finché i valori sono vuoti.
#[utoipa::path(patch, path = "/api/piano/indicatori/{id}", tag = "piano", operation_id = "pianoIndicatoreModifica", params(("id" = Uuid, Path)),
    request_body = ModificaIndicatore,
    responses((status = 200, body = IndicatoreDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn modifica(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(m): Corpo<ModificaIndicatore>) -> Esito<Json<IndicatoreDelPiano>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    modifica_in(&mut lavoro, &chi, id, m).await?;
    lavoro.chiudi().await?;
    uno(&mut *stato.db.acquire().await?, id).await.map(Json)
}

/// La modifica di un indicatore nel lavoro di chi la chiede.
pub(crate) async fn modifica_in(lavoro: &mut Lavoro<'_>, chi: &Chi, id: Uuid, m: ModificaIndicatore) -> Esito<()> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    if m.nome.as_deref().is_some_and(|n| n.trim().is_empty()) {
        return Err(Errore::campo("nome", "Manca il nome"));
    }
    esigi_numeri(m.decimali.unwrap_or(0), m.tolleranza.unwrap_or(0.0))?;
    esigi_peso(m.peso)?;
    let (nodo, chiuso, periodicita) = blocca(lavoro.tx(), id).await?;
    if chiuso {
        return Err(Errore::regola("piano.chiuso", "L'indicatore è chiuso"));
    }
    let (nd, _) = nodo_aperto(lavoro.tx(), nodo).await?;
    esigi_quando_e_chi(lavoro.tx(), chi, nd.esercizio, &[TARGET], Azione::Modificare).await?;
    let prima = foto_indicatore(lavoro.tx(), id).await?;
    if let Some(p) = m.periodicita.filter(|p| *p != periodicita) {
        let (pieni,): (i64,) = sqlx::query_as("select count(*) from valore where indicatore = $1 and (target is not null or consuntivo is not null or motivazione is not null)")
            .bind(id)
            .fetch_one(&mut **lavoro.tx())
            .await?;
        if pieni > 0 {
            return Err(Errore::regola("piano.periodicita", "La periodicità cambia solo finché i valori sono vuoti"));
        }
        sqlx::query("delete from valore where indicatore = $1").bind(id).execute(&mut **lavoro.tx()).await?;
        nascono_i_valori(lavoro.tx(), id, p).await?;
    }
    sqlx::query(
        "update indicatore set nome = coalesce($2, nome), unita = coalesce($3, unita), andamento = coalesce($4, andamento),
                periodicita = coalesce($5, periodicita), decimali = coalesce($6, decimali),
                base = round(coalesce($7::numeric, base), coalesce($6, decimali)), tolleranza = coalesce($8, tolleranza),
                peso = coalesce($9, peso)
          where id = $1",
    )
    .bind(id)
    .bind(m.nome.as_deref().map(str::trim))
    .bind(m.unita.as_deref().map(str::trim))
    .bind(m.andamento.map(Andamento::testo))
    .bind(m.periodicita.map(Periodicita::testo))
    .bind(m.decimali)
    .bind(m.base)
    .bind(m.tolleranza)
    .bind(m.peso)
    .execute(&mut **lavoro.tx())
    .await?;
    let dopo = foto_indicatore(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("indicatore", &id.to_string(), prima.as_ref(), dopo.as_ref()).await
}

/// Chiude un indicatore: resta coi suoi valori, ma non si scrive più e non si riporta.
#[utoipa::path(post, path = "/api/piano/indicatori/{id}/chiudi", tag = "piano", operation_id = "pianoIndicatoreChiudi", params(("id" = Uuid, Path)),
    responses((status = 200, body = IndicatoreDelPiano), (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn chiudi(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>) -> Esito<Json<IndicatoreDelPiano>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    chiudi_in(&mut lavoro, &chi, id).await?;
    lavoro.chiudi().await?;
    uno(&mut *stato.db.acquire().await?, id).await.map(Json)
}

/// La chiusura di un indicatore nel lavoro di chi la chiede.
pub(crate) async fn chiudi_in(lavoro: &mut Lavoro<'_>, chi: &Chi, id: Uuid) -> Esito<()> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    let (nodo, chiuso, _) = blocca(lavoro.tx(), id).await?;
    if chiuso {
        return Err(Errore::regola("piano.chiuso", "L'indicatore è già chiuso"));
    }
    let nd = ordito_albero::nodo_di_esercizio(lavoro.tx(), nodo).await?.ok_or_else(|| Errore::NonTrovato("Il nodo non c'è".into()))?;
    esigi_quando_e_chi(lavoro.tx(), chi, nd.esercizio, &[TARGET], Azione::Modificare).await?;
    let prima = foto_indicatore(lavoro.tx(), id).await?;
    sqlx::query("update indicatore set chiuso_il = now() where id = $1").bind(id).execute(&mut **lavoro.tx()).await?;
    let dopo = foto_indicatore(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("indicatore", &id.to_string(), prima.as_ref(), dopo.as_ref()).await
}

// ---------------------------------------------------------------------------------------------------------------
// I valori
// ---------------------------------------------------------------------------------------------------------------

struct Contesto {
    nodo: NodoDiEsercizio,
    tipo: TipoDiNodo,
    andamento: Andamento,
    decimali: i16,
    tolleranza: f64,
    target: Option<f64>,
    consuntivo: Option<f64>,
    motivazione: Option<String>,
    stato: StatoDelValore,
}

/// Il valore di un periodo da scrivere: l'indicatore bloccato, aperto, su un nodo aperto che porta indicatori.
async fn contesto(tx: &mut Transaction<'static, Postgres>, id: Uuid, periodo: i16) -> Esito<Contesto> {
    let (nodo, chiuso, periodicita) = blocca(tx, id).await?;
    if chiuso {
        return Err(Errore::regola("piano.chiuso", "L'indicatore è chiuso: i suoi valori non si scrivono"));
    }
    if !(1..=periodicita.periodi()).contains(&periodo) {
        return Err(Errore::campo("periodo", format!("Un indicatore {} ha i periodi da 1 a {}", periodicita.testo(), periodicita.periodi())));
    }
    let (nodo, tipo) = nodo_aperto(tx, nodo).await?;
    type Riga = (String, i16, f64, Option<f64>, Option<f64>, Option<String>, String);
    let (andamento, decimali, tolleranza, target, consuntivo, motivazione, stato): Riga = sqlx::query_as(
        "select i.andamento, i.decimali, i.tolleranza::float8, v.target::float8, v.consuntivo::float8, v.motivazione, v.stato
           from valore v join indicatore i on i.id = v.indicatore where v.indicatore = $1 and v.periodo = $2 for update of v",
    )
    .bind(id)
    .bind(periodo)
    .fetch_one(&mut **tx)
    .await?;
    Ok(Contesto { nodo, tipo, andamento: Andamento::da(&andamento), decimali, tolleranza, target, consuntivo, motivazione, stato: StatoDelValore::da(&stato) })
}

fn esigi_motivazione(c: &Contesto, target: Option<f64>, consuntivo: Option<f64>, motivazione: Option<&str>) -> Esito<()> {
    if let (Some(t), Some(v)) = (target, consuntivo)
        && scostamento(c.andamento, t, v, c.tolleranza, c.decimali).1
        && motivazione.is_none_or(|m| m.trim().is_empty())
    {
        return Err(Errore::regola("valore.motivazione", "Il consuntivo è fuori target: serve la motivazione"));
    }
    Ok(())
}

fn non_vuoto(s: Option<String>) -> Option<String> {
    s.map(|s| s.trim().to_owned()).filter(|s| !s.is_empty())
}

/// Scrive target, consuntivo e motivazione di un periodo. Un valore riscritto torna in lavorazione; dove la scala non
/// chiede validazione è validato, e un consuntivo fuori target vuole la motivazione.
#[utoipa::path(put, path = "/api/piano/indicatori/{id}/valori/{periodo}", tag = "piano", operation_id = "pianoValoreScrivi",
    params(("id" = Uuid, Path), ("periodo" = i16, Path)), request_body = ScritturaValore,
    responses((status = 200, body = IndicatoreDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn scrivi_valore(State(stato): State<Stato>, chi: Chi, Path((id, periodo)): Path<(Uuid, i16)>, Corpo(v): Corpo<ScritturaValore>) -> Esito<Json<IndicatoreDelPiano>> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    scrivi_valore_in(&mut lavoro, &chi, id, periodo, Some(v.target), v.consuntivo, v.motivazione).await?;
    lavoro.chiudi().await?;
    uno(&mut *stato.db.acquire().await?, id).await.map(Json)
}

/// La scrittura di un valore nel lavoro di chi la chiede. Senza `target` (`None`), il target resta com'è: così lo
/// lascia una variazione che cambia altro; col target e niente consuntivo, consuntivo e motivazione restano com'erano
/// solo se `consuntivo` e `motivazione` lo ripetono. La usano anche le emissioni, per riportare un totale nel piano.
pub async fn scrivi_valore_in(
    lavoro: &mut Lavoro<'_>,
    chi: &Chi,
    id: Uuid,
    periodo: i16,
    target: Option<Option<f64>>,
    consuntivo: Option<f64>,
    motivazione: Option<String>,
) -> Esito<()> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    for (campo, x) in [("target", target.flatten()), ("consuntivo", consuntivo)] {
        if x.is_some_and(|x| !x.is_finite()) {
            return Err(Errore::campo(campo, "Non è un numero"));
        }
    }
    let c = contesto(lavoro.tx(), id, periodo).await?;
    let target = match target {
        Some(t) => t.map(|x| arrotonda(x, c.decimali)),
        None => c.target,
    };
    let consuntivo = consuntivo.map(|x| arrotonda(x, c.decimali));
    let motivazione = non_vuoto(motivazione);
    let mut risorse = Vec::new();
    if target != c.target {
        risorse.push(TARGET);
    }
    if consuntivo != c.consuntivo || motivazione != c.motivazione {
        risorse.push(CONSUNTIVI);
    }
    if risorse.is_empty() {
        return Ok(());
    }
    esigi_quando_e_chi(lavoro.tx(), chi, c.nodo.esercizio, &risorse, Azione::Modificare).await?;
    let nuovo = if c.tipo.validazione {
        StatoDelValore::InLavorazione
    } else {
        esigi_motivazione(&c, target, consuntivo, motivazione.as_deref())?;
        StatoDelValore::Validato
    };
    let prima = foto_valore(lavoro.tx(), id, periodo).await?;
    sqlx::query(
        "update valore set target = $3, consuntivo = $4, motivazione = $5, stato = $6, motivo = null, modificato_il = now(), modificato_da = $7
          where indicatore = $1 and periodo = $2",
    )
    .bind(id)
    .bind(periodo)
    .bind(target)
    .bind(consuntivo)
    .bind(&motivazione)
    .bind(nuovo.testo())
    .bind(chi.id)
    .execute(&mut **lavoro.tx())
    .await?;
    let dopo = foto_valore(lavoro.tx(), id, periodo).await?;
    lavoro.storia_risorsa("valore", &format!("{id}:{periodo}"), prima.as_ref(), dopo.as_ref()).await
}

/// Le transizioni del valore, tutte qui: `proponi` (da in lavorazione o respinto, con la motivazione se fuori
/// target), `valida` e `respingi` (da proposto; respingere vuole il motivo). Lo stato di partenza sbagliato è un 409.
pub fn transita(azione: &str, da: StatoDelValore, motivo: Option<&str>) -> Esito<StatoDelValore> {
    use StatoDelValore::*;
    let (ammessi, a): (&[StatoDelValore], StatoDelValore) = match azione {
        "proponi" => (&[InLavorazione, Respinto], Proposto),
        "valida" => (&[Proposto], Validato),
        "respingi" => (&[Proposto], Respinto),
        _ => return Err(Errore::NonTrovato(format!("La transizione «{azione}» non c'è"))),
    };
    if !ammessi.contains(&da) {
        return Err(Errore::Conflitto(format!("Un valore {} non si {azione}", da.testo().replace('_', " "))));
    }
    if a == Respinto && motivo.is_none_or(|m| m.trim().is_empty()) {
        return Err(Errore::campo("motivo", "Per respingere serve il motivo"));
    }
    Ok(a)
}

/// Propone, valida o respinge il valore di un periodo, dove la scala chiede la validazione.
#[utoipa::path(post, path = "/api/piano/indicatori/{id}/valori/{periodo}/{transizione}", tag = "piano", operation_id = "pianoValoreTransita",
    params(("id" = Uuid, Path), ("periodo" = i16, Path), ("transizione" = String, Path, description = "proponi, valida o respingi")),
    request_body = TransizioneValore,
    responses((status = 200, body = IndicatoreDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn transita_valore(
    State(stato): State<Stato>,
    chi: Chi,
    Path((id, periodo, azione)): Path<(Uuid, i16, String)>,
    Corpo(t): Corpo<TransizioneValore>,
) -> Esito<Json<IndicatoreDelPiano>> {
    let permesso = if azione == "proponi" { Azione::Modificare } else { Azione::Promuovere };
    chi.ruolo.esigi(permesso, RISORSA, ETICHETTA)?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let c = contesto(lavoro.tx(), id, periodo).await?;
    if !c.tipo.validazione {
        return Err(Errore::regola("valore.validazione", format!("I valori del nodo {} non passano dalla validazione", c.nodo.codice)));
    }
    let motivo = non_vuoto(t.motivo);
    let a = transita(&azione, c.stato, motivo.as_deref())?;
    if a == StatoDelValore::Proposto {
        if c.target.is_none() && c.consuntivo.is_none() {
            return Err(Errore::regola("valore.vuoto", "Un valore vuoto non si propone"));
        }
        esigi_motivazione(&c, c.target, c.consuntivo, c.motivazione.as_deref())?;
    }
    let risorsa = if c.consuntivo.is_some() { CONSUNTIVI } else { TARGET };
    esigi_quando_e_chi(lavoro.tx(), &chi, c.nodo.esercizio, &[risorsa], permesso).await?;
    let prima = foto_valore(lavoro.tx(), id, periodo).await?;
    sqlx::query("update valore set stato = $3, motivo = $4, modificato_il = now(), modificato_da = $5 where indicatore = $1 and periodo = $2")
        .bind(id)
        .bind(periodo)
        .bind(a.testo())
        .bind(if a == StatoDelValore::Respinto { motivo } else { None })
        .bind(chi.id)
        .execute(&mut **lavoro.tx())
        .await?;
    let dopo = foto_valore(lavoro.tx(), id, periodo).await?;
    lavoro.storia_risorsa("valore", &format!("{id}:{periodo}"), prima.as_ref(), dopo.as_ref()).await?;
    lavoro.chiudi().await?;
    uno(&mut *stato.db.acquire().await?, id).await.map(Json)
}

// ---------------------------------------------------------------------------------------------------------------
// Il riporto
// ---------------------------------------------------------------------------------------------------------------

/// Gli indicatori aperti di un albero passano a quello dell'esercizio nuovo, sui nodi aperti con lo stesso codice
/// interno che portano indicatori e non hanno già un indicatore con lo stesso codice. I valori nascono vuoti; la base
/// è l'ultimo consuntivo, se c'è.
#[utoipa::path(post, path = "/api/piano/riporta", tag = "piano", operation_id = "pianoRiporta", request_body = RiportoPiano,
    responses((status = 200, body = PianoRiportato), (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail),
        (status = 409, body = ordito_base::errore::ProblemDetail), (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn riporta(State(stato): State<Stato>, chi: Chi, Corpo(r): Corpo<RiportoPiano>) -> Esito<Json<PianoRiportato>> {
    chi.ruolo.esigi(Azione::Creare, RISORSA, ETICHETTA)?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, Some("riporto del piano all'esercizio nuovo")).await?;
    let da = ordito_albero::albero_di_esercizio(lavoro.tx(), r.da).await?;
    let a = ordito_albero::albero_di_esercizio(lavoro.tx(), r.a).await?;
    if da.tipo != a.tipo || da.id == a.id {
        return Err(Errore::regola("piano.riporto", "Il piano si riporta fra due alberi diversi dello stesso tipo"));
    }
    esigi_quando_e_chi(lavoro.tx(), &chi, a.esercizio, &[TARGET], Azione::Creare).await?;
    type Riga = (Uuid, Uuid, String, Uuid);
    let coppie: Vec<Riga> = sqlx::query_as(
        "select i.id, m.id, i.codice, m.id from indicatore i
           join albero_nodo n on n.id = i.nodo
           join albero_nodo m on m.albero = $2 and m.codice = n.codice and m.chiuso_il is null
          where n.albero = $1 and i.chiuso_il is null
            and not exists (select 1 from indicatore x where x.nodo = m.id and x.codice = i.codice)
          order by n.posizione, i.ordine",
    )
    .bind(da.id)
    .bind(a.id)
    .fetch_all(&mut **lavoro.tx())
    .await?;
    let mut riportati = 0;
    let mut tipi: HashMap<Uuid, bool> = HashMap::new();
    for (vecchio, nodo, _, _) in coppie {
        let porta = match tipi.get(&nodo) {
            Some(p) => *p,
            None => {
                let p = ordito_albero::nodo_di_esercizio(lavoro.tx(), nodo).await?.and_then(|n| n.tipo).is_some_and(|t| t.indicatori);
                tipi.insert(nodo, p);
                p
            }
        };
        if !porta {
            continue;
        }
        let id = Uuid::new_v4();
        let periodicita: String = sqlx::query_scalar(
            "insert into indicatore (id, nodo, codice, nome, unita, andamento, periodicita, decimali, base, tolleranza, ordine, peso)
             select $1, $2, i.codice, i.nome, i.unita, i.andamento, i.periodicita, i.decimali,
                    coalesce((select v.consuntivo from valore v where v.indicatore = i.id and v.consuntivo is not null order by v.periodo desc limit 1), i.base),
                    i.tolleranza, (select count(*) + 1 from indicatore x where x.nodo = $2), i.peso
               from indicatore i where i.id = $3
             returning periodicita",
        )
        .bind(id)
        .bind(nodo)
        .bind(vecchio)
        .fetch_one(&mut **lavoro.tx())
        .await?;
        nascono_i_valori(lavoro.tx(), id, Periodicita::da(&periodicita)).await?;
        let dopo = foto_indicatore(lavoro.tx(), id).await?;
        lavoro.storia_risorsa("indicatore", &id.to_string(), None, dopo.as_ref()).await?;
        riportati += 1;
    }
    lavoro.chiudi().await?;
    Ok(Json(PianoRiportato { indicatori: riportati }))
}

#[cfg(test)]
mod prove {
    use super::*;

    #[test]
    fn lo_scostamento_segue_l_andamento() {
        use Andamento::*;
        // (andamento, target, consuntivo, tolleranza) → (scostamento, fuori)
        let casi = [
            (Crescente, 100.0, 110.0, 0.0, (10.0, false)),
            (Crescente, 100.0, 95.0, 0.0, (-5.0, true)),
            (Crescente, 100.0, 95.0, 5.0, (-5.0, false)),
            (Decrescente, 30.0, 25.0, 0.0, (5.0, false)),
            (Decrescente, 30.0, 31.0, 0.0, (-1.0, true)),
            (Stabile, 50.0, 52.0, 2.0, (-2.0, false)),
            (Stabile, 50.0, 47.0, 2.0, (-3.0, true)),
        ];
        for (a, t, c, tol, atteso) in casi {
            assert_eq!(scostamento(a, t, c, tol, 2), atteso, "{a:?} {t} {c} {tol}");
        }
        assert_eq!(scostamento(Crescente, 0.1, 0.3, 0.0, 2).0, 0.2);
    }

    #[test]
    fn le_transizioni_stanno_in_un_posto() {
        use StatoDelValore::*;
        assert_eq!(transita("proponi", InLavorazione, None).unwrap(), Proposto);
        assert_eq!(transita("proponi", Respinto, None).unwrap(), Proposto);
        assert_eq!(transita("valida", Proposto, None).unwrap(), Validato);
        assert_eq!(transita("respingi", Proposto, Some("Manca la fonte")).unwrap(), Respinto);
        assert!(matches!(transita("respingi", Proposto, Some("  ")), Err(Errore::Validazione(_))));
        assert!(matches!(transita("valida", InLavorazione, None), Err(Errore::Conflitto(_))));
        assert!(matches!(transita("proponi", Validato, None), Err(Errore::Conflitto(_))));
        assert!(matches!(transita("annulla", Proposto, None), Err(Errore::NonTrovato(_))));
    }

    #[test]
    fn i_periodi_hanno_un_nome() {
        assert_eq!(Periodicita::Mensile.etichetta(3), "Marzo");
        assert_eq!(Periodicita::Semestrale.etichetta(2), "2° semestre");
        assert_eq!((Periodicita::Trimestrale.periodi(), Periodicita::Annuale.etichetta(1)), (4, "Anno".to_owned()));
    }
}
