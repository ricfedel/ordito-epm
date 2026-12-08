//! Le variazioni del piano (R3b, `PIANO.md` §6): un pacchetto di proposte su un albero, approvate insieme in una
//! revisione con nome e atto, o respinte col motivo.
//!
//! - **Le proposte** cambiano i campi di un elemento, fanno nascere un nodo (con il suo elemento) o lo chiudono, fanno
//!   nascere, cambiano o chiudono un indicatore, cambiano un target o il peso di un nodo. Una proposta può nominare un nodo o un indicatore
//!   che nasce in un'altra proposta della stessa variazione, venuta prima: al posto dell'id c'è quello della proposta.
//! - **Finché la variazione è aperta** il piano in vigore non cambia: le proposte stanno nella variazione. Ogni proposta
//!   nuova si prova applicando tutta la variazione in una transazione che poi si annulla, con i controlli di sempre.
//! - **Approvare** applica tutte le proposte in ordine in una sola revisione (motivo `variazione`), col nome e l'atto: se
//!   una fallisce non passa nessuna, e l'errore dice quale. **Respingere** vuole il motivo.
//! - **Quando e chi**: le variazioni si scrivono nelle fasi che aprono `_variazioni` (il calendario di `ordito-ente`), e
//!   dentro una variazione il calendario guarda solo quella fase, al posto di `_target`, `_alberi` e delle collezioni.
//!   Scriverle vuole `modificare` sulla risorsa `_piano`, approvarle e respingerle `promuovere`, anche nel profilo
//!   dell'esercizio; le proposte passano poi dai permessi di chi approva.

use std::collections::HashMap;

use axum::Json;
use axum::extract::{Path, State};
use chrono::{DateTime, Utc};
use ordito_albero::NuovoNodo;
use ordito_base::Chi;
use ordito_base::errore::{Corpo, Errore, Esito};
use ordito_base::permessi::Azione;
use ordito_dati::Stato;
use ordito_dati::elementi::{ModificaElemento, NuovoElemento};
use ordito_dati::modello::Modello;
use ordito_dati::storia::{Lavoro, Motivo};
use ordito_ente::{Calendario, Persone, VARIAZIONI};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value, json};
use sqlx::{PgConnection, Postgres, Transaction};
use utoipa::ToSchema;
use utoipa_axum::router::OpenApiRouter;
use utoipa_axum::routes;
use uuid::Uuid;

use crate::{ETICHETTA, ModificaIndicatore, NuovoIndicatore, RISORSA};

pub fn rotte() -> OpenApiRouter<Stato> {
    OpenApiRouter::new()
        .routes(routes!(elenco, crea))
        .routes(routes!(leggi, modifica))
        .routes(routes!(proponi))
        .routes(routes!(togli))
        .routes(routes!(approva))
        .routes(routes!(respingi))
}

// ---------------------------------------------------------------------------------------------------------------
// Il contratto
// ---------------------------------------------------------------------------------------------------------------

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum TipoDiProposta {
    /// Cambiano i campi di un elemento dell'albero (`bersaglio`, `dati`).
    Elemento,
    /// Nasce un nodo con il suo elemento (`collezione`, `dati`, `padre`, `codice`, `ordine`).
    NodoNuovo,
    /// Si chiude un nodo col suo sottoalbero (`bersaglio`).
    NodoChiuso,
    /// Nasce un indicatore sul nodo `bersaglio` (`indicatore`).
    IndicatoreNuovo,
    /// Cambia la definizione dell'indicatore `bersaglio` (`modifica`).
    IndicatoreModifica,
    /// Si chiude l'indicatore `bersaglio`.
    IndicatoreChiuso,
    /// Cambia il target di un periodo dell'indicatore `bersaglio` (`periodo`, `target`; senza, vuoto).
    Target,
    /// Cambia il peso del nodo `bersaglio` (`peso`).
    PesoNodo,
}

/// Una proposta di una variazione. `bersaglio` e `padre` possono nominare l'id di una proposta che viene prima, al
/// posto del nodo o dell'indicatore che quella fa nascere (o, per `elemento`, dell'elemento del suo nodo).
#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct PropostaDiVariazione {
    pub tipo: TipoDiProposta,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub bersaglio: Option<Uuid>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub padre: Option<Uuid>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub collezione: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    #[schema(value_type = Option<HashMap<String, Value>>)]
    pub dati: Option<Map<String, Value>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub codice: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub ordine: Option<i32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub indicatore: Option<NuovoIndicatore>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub modifica: Option<ModificaIndicatore>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub periodo: Option<i16>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub target: Option<f64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub peso: Option<f64>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PropostaNellaVariazione {
    pub id: Uuid,
    pub ordine: i32,
    pub proposta: PropostaDiVariazione,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum StatoDellaVariazione {
    Aperta,
    Approvata,
    Respinta,
}

/// Una variazione del piano di un albero, con le sue proposte.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct VariazioneDelPiano {
    pub id: Uuid,
    pub albero: Uuid,
    pub numero: i32,
    pub nome: String,
    pub atto: Option<String>,
    pub stato: StatoDellaVariazione,
    /// Perché è stata respinta.
    pub motivo: Option<String>,
    #[serde(serialize_with = "ordito_base::tempo::istante")]
    #[schema(value_type = String)]
    pub creata_il: DateTime<Utc>,
    pub creata_da: Option<String>,
    #[serde(serialize_with = "ordito_base::tempo::istante_opzionale")]
    #[schema(value_type = Option<String>)]
    pub chiusa_il: Option<DateTime<Utc>>,
    pub chiusa_da: Option<String>,
    /// La revisione che l'ha applicata.
    pub revisione: Option<i64>,
    pub proposte: Vec<PropostaNellaVariazione>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct NuovaVariazioneDelPiano {
    /// Unico: diventa il nome della revisione.
    pub nome: String,
    /// L'atto che la adotta (una delibera).
    pub atto: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ModificaVariazioneDelPiano {
    pub nome: Option<String>,
    /// Vuoto, l'atto si toglie.
    pub atto: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct RifiutoDellaVariazione {
    pub motivo: Option<String>,
}

// ---------------------------------------------------------------------------------------------------------------
// La lettura
// ---------------------------------------------------------------------------------------------------------------

type RigaVariazione = (Uuid, Uuid, i32, String, Option<String>, String, Option<String>, DateTime<Utc>, Option<String>, Option<DateTime<Utc>>, Option<String>, Option<i64>);
const VARIAZIONE: &str = "select v.id, v.albero, v.numero, v.nome, v.atto, v.stato, v.motivo, v.creata_il, c.nome_completo, v.chiusa_il, d.nome_completo, v.revisione
                            from variazione v left join base.utente c on c.id = v.creata_da left join base.utente d on d.id = v.chiusa_da";

fn stato_da(s: &str) -> StatoDellaVariazione {
    match s {
        "approvata" => StatoDellaVariazione::Approvata,
        "respinta" => StatoDellaVariazione::Respinta,
        _ => StatoDellaVariazione::Aperta,
    }
}

async fn variazioni(db: &mut PgConnection, dove: &str, id: Uuid) -> Esito<Vec<VariazioneDelPiano>> {
    let righe: Vec<RigaVariazione> = sqlx::query_as(sqlx::AssertSqlSafe(format!("{VARIAZIONE} where {dove} order by v.numero desc"))).bind(id).fetch_all(&mut *db).await?;
    let ids: Vec<Uuid> = righe.iter().map(|r| r.0).collect();
    let proposte: Vec<(Uuid, Uuid, i32, Value)> =
        sqlx::query_as("select variazione, id, ordine, proposta from variazione_proposta where variazione = any($1) order by variazione, ordine").bind(&ids).fetch_all(&mut *db).await?;
    let mut per: HashMap<Uuid, Vec<PropostaNellaVariazione>> = HashMap::new();
    for (v, id, ordine, p) in proposte {
        let proposta = serde_json::from_value(p).map_err(|e| Errore::Interno(e.into()))?;
        per.entry(v).or_default().push(PropostaNellaVariazione { id, ordine, proposta });
    }
    Ok(righe
        .into_iter()
        .map(|(id, albero, numero, nome, atto, stato, motivo, creata_il, creata_da, chiusa_il, chiusa_da, revisione)| VariazioneDelPiano {
            id,
            albero,
            numero,
            nome,
            atto,
            stato: stato_da(&stato),
            motivo,
            creata_il,
            creata_da,
            chiusa_il,
            chiusa_da,
            revisione,
            proposte: per.remove(&id).unwrap_or_default(),
        })
        .collect())
}

async fn una(db: &mut PgConnection, id: Uuid) -> Esito<VariazioneDelPiano> {
    variazioni(db, "v.id = $1", id).await?.pop().ok_or_else(|| Errore::NonTrovato("La variazione non c'è".into()))
}

/// Le variazioni del piano di un albero, dalla più recente.
#[utoipa::path(get, path = "/api/piano/alberi/{albero}/variazioni", tag = "piano", operation_id = "pianoVariazioni", params(("albero" = Uuid, Path)),
    responses((status = 200, body = Vec<VariazioneDelPiano>), (status = 403, body = ordito_base::errore::ProblemDetail)))]
async fn elenco(State(stato): State<Stato>, chi: Chi, Path(albero): Path<Uuid>) -> Esito<Json<Vec<VariazioneDelPiano>>> {
    chi.ruolo.esigi(Azione::Leggere, RISORSA, ETICHETTA)?;
    Ok(Json(variazioni(&mut *stato.db.acquire().await?, "v.albero = $1", albero).await?))
}

#[utoipa::path(get, path = "/api/piano/variazioni/{id}", tag = "piano", operation_id = "pianoVariazione", params(("id" = Uuid, Path)),
    responses((status = 200, body = VariazioneDelPiano), (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail)))]
async fn leggi(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>) -> Esito<Json<VariazioneDelPiano>> {
    chi.ruolo.esigi(Azione::Leggere, RISORSA, ETICHETTA)?;
    Ok(Json(una(&mut *stato.db.acquire().await?, id).await?))
}

// ---------------------------------------------------------------------------------------------------------------
// Quando e chi
// ---------------------------------------------------------------------------------------------------------------

/// Le variazioni si scrivono nelle fasi che aprono `_variazioni`, con il permesso del ruolo e del profilo.
async fn esigi_quando_e_chi(tx: &mut Transaction<'static, Postgres>, chi: &Chi, esercizio: Uuid, azione: Azione) -> Esito<()> {
    chi.ruolo.esigi(azione, RISORSA, ETICHETTA)?;
    Calendario::default().esigi_risorsa(tx, VARIAZIONI, "Variazioni del piano", esercizio).await?;
    Persone::esigi_su_risorsa(tx, chi, esercizio, RISORSA, ETICHETTA, azione).await
}

/// La variazione bloccata fino alla fine del lavoro, aperta: il suo albero e il suo esercizio.
async fn aperta(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<(Uuid, Uuid)> {
    let r: Option<(Uuid, String, Uuid)> =
        sqlx::query_as("select v.albero, v.stato, a.esercizio from variazione v join albero a on a.id = v.albero where v.id = $1 for update of v").bind(id).fetch_optional(&mut **tx).await?;
    let (albero, stato, esercizio) = r.ok_or_else(|| Errore::NonTrovato("La variazione non c'è".into()))?;
    if stato != "aperta" {
        return Err(Errore::Conflitto(format!("La variazione è {stato}: non cambia più")));
    }
    Ok((albero, esercizio))
}

async fn foto(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<Option<Value>> {
    Ok(sqlx::query_scalar("select jsonb_build_object('albero', albero, 'numero', numero, 'nome', nome, 'atto', atto, 'stato', stato, 'motivo', motivo, 'revisione', revisione) from variazione where id = $1")
        .bind(id)
        .fetch_optional(&mut **tx)
        .await?)
}

fn testo(s: Option<String>) -> Option<String> {
    s.map(|s| s.trim().to_owned()).filter(|s| !s.is_empty())
}

async fn esigi_nome(tx: &mut Transaction<'static, Postgres>, nome: &str, escluso: Option<Uuid>) -> Esito<()> {
    if nome.is_empty() || nome.chars().count() > 200 {
        return Err(Errore::campo("nome", "Da 1 a 200 caratteri"));
    }
    let preso: Option<(Uuid,)> = sqlx::query_as("select id from variazione where nome = $1 and id is distinct from $2").bind(nome).bind(escluso).fetch_optional(&mut **tx).await?;
    let revisione: Option<(i64,)> = sqlx::query_as("select id from revisione where nome = $1").bind(nome).fetch_optional(&mut **tx).await?;
    if preso.is_some() || revisione.is_some() {
        return Err(Errore::campo("nome", format!("Il nome «{nome}» c'è già")));
    }
    Ok(())
}

// ---------------------------------------------------------------------------------------------------------------
// La variazione e le sue proposte
// ---------------------------------------------------------------------------------------------------------------

/// Una variazione nuova, aperta e senza proposte, col numero che segue nell'albero.
#[utoipa::path(post, path = "/api/piano/alberi/{albero}/variazioni", tag = "piano", operation_id = "pianoVariazioneCrea", params(("albero" = Uuid, Path)),
    request_body = NuovaVariazioneDelPiano,
    responses((status = 200, body = VariazioneDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail)))]
async fn crea(State(stato): State<Stato>, chi: Chi, Path(albero): Path<Uuid>, Corpo(n): Corpo<NuovaVariazioneDelPiano>) -> Esito<Json<VariazioneDelPiano>> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let esercizio: Option<(Uuid,)> = sqlx::query_as("select esercizio from albero where id = $1 for update").bind(albero).fetch_optional(&mut **lavoro.tx()).await?;
    let (esercizio,) = esercizio.ok_or_else(|| Errore::NonTrovato("L'albero non c'è".into()))?;
    esigi_quando_e_chi(lavoro.tx(), &chi, esercizio, Azione::Modificare).await?;
    let nome = n.nome.trim().to_owned();
    esigi_nome(lavoro.tx(), &nome, None).await?;
    let id = Uuid::new_v4();
    sqlx::query(
        "insert into variazione (id, albero, numero, nome, atto, creata_da)
         values ($1, $2, (select coalesce(max(numero), 0) + 1 from variazione where albero = $2), $3, $4, $5)",
    )
    .bind(id)
    .bind(albero)
    .bind(&nome)
    .bind(testo(n.atto))
    .bind(chi.id)
    .execute(&mut **lavoro.tx())
    .await?;
    let dopo = foto(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("variazione", &id.to_string(), None, dopo.as_ref()).await?;
    lavoro.chiudi().await?;
    Ok(Json(una(&mut *stato.db.acquire().await?, id).await?))
}

/// Il nome e l'atto di una variazione aperta.
#[utoipa::path(patch, path = "/api/piano/variazioni/{id}", tag = "piano", operation_id = "pianoVariazioneModifica", params(("id" = Uuid, Path)),
    request_body = ModificaVariazioneDelPiano,
    responses((status = 200, body = VariazioneDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail)))]
async fn modifica(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(m): Corpo<ModificaVariazioneDelPiano>) -> Esito<Json<VariazioneDelPiano>> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let (_, esercizio) = aperta(lavoro.tx(), id).await?;
    esigi_quando_e_chi(lavoro.tx(), &chi, esercizio, Azione::Modificare).await?;
    let prima = foto(lavoro.tx(), id).await?;
    let nome = m.nome.map(|n| n.trim().to_owned());
    if let Some(n) = &nome {
        esigi_nome(lavoro.tx(), n, Some(id)).await?;
    }
    sqlx::query("update variazione set nome = coalesce($2, nome), atto = case when $3 then $4 else atto end where id = $1")
        .bind(id)
        .bind(nome)
        .bind(m.atto.is_some())
        .bind(testo(m.atto))
        .execute(&mut **lavoro.tx())
        .await?;
    let dopo = foto(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("variazione", &id.to_string(), prima.as_ref(), dopo.as_ref()).await?;
    lavoro.chiudi().await?;
    Ok(Json(una(&mut *stato.db.acquire().await?, id).await?))
}

/// La forma di una proposta: ciò che il suo tipo vuole.
fn esigi_forma(p: &PropostaDiVariazione) -> Esito<()> {
    let manca = |campo: &str| Err(Errore::campo(campo, "Obbligatorio per questo tipo di proposta"));
    match p.tipo {
        TipoDiProposta::NodoNuovo => {
            if p.collezione.as_deref().is_none_or(str::is_empty) {
                return manca("collezione");
            }
        }
        TipoDiProposta::Elemento if p.dati.as_ref().is_none_or(Map::is_empty) => return manca("dati"),
        TipoDiProposta::IndicatoreNuovo if p.indicatore.is_none() => return manca("indicatore"),
        TipoDiProposta::IndicatoreModifica if p.modifica.is_none() => return manca("modifica"),
        TipoDiProposta::Target if p.periodo.is_none() => return manca("periodo"),
        TipoDiProposta::PesoNodo if p.peso.is_none() => return manca("peso"),
        _ => {}
    }
    if p.tipo != TipoDiProposta::NodoNuovo && p.bersaglio.is_none() {
        return manca("bersaglio");
    }
    if p.target.is_some_and(|t| !t.is_finite()) {
        return Err(Errore::campo("target", "Non è un numero"));
    }
    Ok(())
}

async fn proposte_di(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<Vec<(Uuid, PropostaDiVariazione)>> {
    let righe: Vec<(Uuid, Value)> = sqlx::query_as("select id, proposta from variazione_proposta where variazione = $1 order by ordine").bind(id).fetch_all(&mut **tx).await?;
    righe.into_iter().map(|(id, p)| Ok((id, serde_json::from_value(p).map_err(|e| Errore::Interno(e.into()))?))).collect()
}

/// Prova le proposte: le applica in un lavoro che poi si annulla. Il piano in vigore non cambia.
async fn prova(stato: &Stato, chi: &Chi, variazione: Uuid, albero: Uuid, proposte: &[(Uuid, PropostaDiVariazione)]) -> Esito<()> {
    let modello = stato.modello().await?;
    let mut lavoro = Lavoro::apri(stato, chi, Motivo::Variazione, None).await?;
    applica(&mut lavoro, stato, &modello, chi, variazione, albero, proposte).await
    // Il lavoro non si chiude: la transazione si annulla.
}

/// Aggiunge una proposta in fondo; prima la prova con tutte le altre.
#[utoipa::path(post, path = "/api/piano/variazioni/{id}/proposte", tag = "piano", operation_id = "pianoVariazioneProponi", params(("id" = Uuid, Path)),
    request_body = PropostaDiVariazione,
    responses((status = 200, body = VariazioneDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn proponi(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(p): Corpo<PropostaDiVariazione>) -> Esito<Json<VariazioneDelPiano>> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    esigi_forma(&p)?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let (albero, esercizio) = aperta(lavoro.tx(), id).await?;
    esigi_quando_e_chi(lavoro.tx(), &chi, esercizio, Azione::Modificare).await?;
    let mut proposte = proposte_di(lavoro.tx(), id).await?;
    let nuova = Uuid::new_v4();
    proposte.push((nuova, p.clone()));
    prova(&stato, &chi, id, albero, &proposte).await?;
    let ordine = proposte.len() as i32;
    let proposta = serde_json::to_value(&p).map_err(|e| Errore::Interno(e.into()))?;
    sqlx::query("insert into variazione_proposta (id, variazione, ordine, proposta) values ($1, $2, $3, $4)")
        .bind(nuova)
        .bind(id)
        .bind(ordine)
        .bind(&proposta)
        .execute(&mut **lavoro.tx())
        .await?;
    lavoro.storia_risorsa("variazione_proposta", &nuova.to_string(), None, Some(&json!({ "variazione": id, "ordine": ordine, "proposta": proposta }))).await?;
    lavoro.chiudi().await?;
    Ok(Json(una(&mut *stato.db.acquire().await?, id).await?))
}

/// Toglie una proposta; quelle che restano si provano ancora (una può nominare quella tolta).
#[utoipa::path(delete, path = "/api/piano/variazioni/{id}/proposte/{proposta}", tag = "piano", operation_id = "pianoVariazioneTogli",
    params(("id" = Uuid, Path), ("proposta" = Uuid, Path)),
    responses((status = 200, body = VariazioneDelPiano), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn togli(State(stato): State<Stato>, chi: Chi, Path((id, proposta)): Path<(Uuid, Uuid)>) -> Esito<Json<VariazioneDelPiano>> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let (albero, esercizio) = aperta(lavoro.tx(), id).await?;
    esigi_quando_e_chi(lavoro.tx(), &chi, esercizio, Azione::Modificare).await?;
    let mut proposte = proposte_di(lavoro.tx(), id).await?;
    let Some(i) = proposte.iter().position(|(p, _)| *p == proposta) else {
        return Err(Errore::NonTrovato("La proposta non c'è".into()));
    };
    let (_, tolta) = proposte.remove(i);
    if !proposte.is_empty() {
        prova(&stato, &chi, id, albero, &proposte).await?;
    }
    sqlx::query("delete from variazione_proposta where id = $1").bind(proposta).execute(&mut **lavoro.tx()).await?;
    // Le altre risalgono, in due passi per non incontrare l'unicità dell'ordine.
    sqlx::query("update variazione_proposta set ordine = -ordine where variazione = $1 and ordine > $2").bind(id).bind(i as i32 + 1).execute(&mut **lavoro.tx()).await?;
    sqlx::query("update variazione_proposta set ordine = -ordine - 1 where variazione = $1 and ordine < 0").bind(id).execute(&mut **lavoro.tx()).await?;
    let prima = json!({ "variazione": id, "ordine": i + 1, "proposta": tolta });
    lavoro.storia_risorsa("variazione_proposta", &proposta.to_string(), Some(&prima), None).await?;
    lavoro.chiudi().await?;
    Ok(Json(una(&mut *stato.db.acquire().await?, id).await?))
}

/// Approva la variazione: tutte le proposte in una revisione col nome e l'atto, o nessuna.
#[utoipa::path(post, path = "/api/piano/variazioni/{id}/approva", tag = "piano", operation_id = "pianoVariazioneApprova", params(("id" = Uuid, Path)),
    responses((status = 200, body = VariazioneDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn approva(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>) -> Esito<Json<VariazioneDelPiano>> {
    chi.ruolo.esigi(Azione::Promuovere, RISORSA, ETICHETTA)?;
    let modello = stato.modello().await?;
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Variazione, None).await?;
    let (albero, esercizio) = aperta(lavoro.tx(), id).await?;
    esigi_quando_e_chi(lavoro.tx(), &chi, esercizio, Azione::Promuovere).await?;
    let proposte = proposte_di(lavoro.tx(), id).await?;
    if proposte.is_empty() {
        return Err(Errore::regola("variazione.vuota", "La variazione non ha proposte"));
    }
    let (nome, atto): (String, Option<String>) = sqlx::query_as("select nome, atto from variazione where id = $1").bind(id).fetch_one(&mut **lavoro.tx()).await?;
    lavoro.chiama(&nome, atto.as_deref()).await?;
    let prima = foto(lavoro.tx(), id).await?;
    applica(&mut lavoro, &stato, &modello, &chi, id, albero, &proposte).await?;
    sqlx::query("update variazione set stato = 'approvata', revisione = $2, chiusa_il = now(), chiusa_da = $3 where id = $1")
        .bind(id)
        .bind(lavoro.revisione())
        .bind(chi.id)
        .execute(&mut **lavoro.tx())
        .await?;
    let dopo = foto(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("variazione", &id.to_string(), prima.as_ref(), dopo.as_ref()).await?;
    lavoro.chiudi().await?;
    stato.sveglia.notify_one();
    Ok(Json(una(&mut *stato.db.acquire().await?, id).await?))
}

/// Respinge la variazione, col motivo: il piano resta com'è.
#[utoipa::path(post, path = "/api/piano/variazioni/{id}/respingi", tag = "piano", operation_id = "pianoVariazioneRespingi", params(("id" = Uuid, Path)),
    request_body = RifiutoDellaVariazione,
    responses((status = 200, body = VariazioneDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail)))]
async fn respingi(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(r): Corpo<RifiutoDellaVariazione>) -> Esito<Json<VariazioneDelPiano>> {
    chi.ruolo.esigi(Azione::Promuovere, RISORSA, ETICHETTA)?;
    let Some(motivo) = testo(r.motivo) else {
        return Err(Errore::campo("motivo", "Per respingere serve il motivo"));
    };
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let (_, esercizio) = aperta(lavoro.tx(), id).await?;
    esigi_quando_e_chi(lavoro.tx(), &chi, esercizio, Azione::Promuovere).await?;
    let prima = foto(lavoro.tx(), id).await?;
    sqlx::query("update variazione set stato = 'respinta', motivo = $2, chiusa_il = now(), chiusa_da = $3 where id = $1")
        .bind(id)
        .bind(&motivo)
        .bind(chi.id)
        .execute(&mut **lavoro.tx())
        .await?;
    let dopo = foto(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("variazione", &id.to_string(), prima.as_ref(), dopo.as_ref()).await?;
    lavoro.chiudi().await?;
    Ok(Json(una(&mut *stato.db.acquire().await?, id).await?))
}

// ---------------------------------------------------------------------------------------------------------------
// L'applicazione
// ---------------------------------------------------------------------------------------------------------------

/// L'errore di una proposta, con il suo numero: i campi diventano `proposte[n].campo`.
fn della_proposta(n: usize, e: Errore) -> Errore {
    let prefisso = |s: String| format!("Proposta {n}: {s}");
    match e {
        Errore::NonTrovato(s) => Errore::NonTrovato(prefisso(s)),
        Errore::Vietato(s) => Errore::Vietato(prefisso(s)),
        Errore::Richiesta(s) => Errore::Richiesta(prefisso(s)),
        Errore::Conflitto(s) => Errore::Conflitto(prefisso(s)),
        Errore::Regola { codice, dettaglio } => Errore::Regola { codice, dettaglio: prefisso(dettaglio) },
        Errore::Validazione(v) => Errore::Validazione(
            v.into_iter()
                .map(|mut v| {
                    v.field = format!("proposte[{}].{}", n - 1, v.field);
                    v
                })
                .collect(),
        ),
        altro => altro,
    }
}

/// Il nodo o l'indicatore `id` nasce in una proposta di prima? Allora vale quello nato.
fn risolvi(nati: &HashMap<Uuid, Uuid>, id: Option<Uuid>) -> Option<Uuid> {
    id.map(|id| nati.get(&id).copied().unwrap_or(id))
}

/// Applica le proposte in ordine nel lavoro, dentro la fase delle variazioni.
async fn applica(lavoro: &mut Lavoro<'_>, stato: &Stato, modello: &Modello, chi: &Chi, variazione: Uuid, albero: Uuid, proposte: &[(Uuid, PropostaDiVariazione)]) -> Esito<()> {
    ordito_ente::entra_in_variazione(lavoro.tx(), variazione).await?;
    let a = ordito_albero::albero_di_esercizio(lavoro.tx(), albero).await?;
    // Ciò che nasce: per una proposta, il nodo o l'indicatore; per l'elemento di un nodo nato, il suo elemento.
    let mut nati: HashMap<Uuid, Uuid> = HashMap::new();
    let mut elementi_nati: HashMap<Uuid, Uuid> = HashMap::new();
    for (i, (pid, p)) in proposte.iter().enumerate() {
        uno(lavoro, stato, modello, chi, &a, &mut nati, &mut elementi_nati, *pid, p.clone()).await.map_err(|e| della_proposta(i + 1, e))?;
    }
    Ok(())
}

#[allow(clippy::too_many_arguments)]
async fn uno(
    lavoro: &mut Lavoro<'_>,
    stato: &Stato,
    modello: &Modello,
    chi: &Chi,
    a: &ordito_albero::AlberoDiEsercizio,
    nati: &mut HashMap<Uuid, Uuid>,
    elementi_nati: &mut HashMap<Uuid, Uuid>,
    pid: Uuid,
    p: PropostaDiVariazione,
) -> Esito<()> {
    let bersaglio = risolvi(nati, p.bersaglio);
    match p.tipo {
        TipoDiProposta::Elemento => {
            let elemento = p.bersaglio.and_then(|b| elementi_nati.get(&b).copied()).or(bersaglio).unwrap_or_default();
            let suo: Option<(Uuid,)> =
                sqlx::query_as("select id from albero_nodo where elemento = $1 and albero = $2").bind(elemento).bind(a.id).fetch_optional(&mut **lavoro.tx()).await?;
            if suo.is_none() {
                return Err(Errore::regola("variazione.bersaglio", "L'elemento non sta in un nodo di questo albero"));
            }
            let m = ModificaElemento { stato: None, proprietario: None, dati: p.dati, righe: None };
            ordito_dati::elementi::modifica_con_righe(lavoro, stato, modello, chi, elemento, m).await
        }
        TipoDiProposta::NodoNuovo => {
            let collezione = p.collezione.unwrap_or_default();
            let c = modello.collezione(&collezione)?;
            let mut dati = p.dati.unwrap_or_default();
            if c.campi.iter().any(|f| f.nome == "esercizio") && !dati.contains_key("esercizio") {
                dati.insert("esercizio".into(), Value::String(a.esercizio.to_string()));
            }
            let nuovo = NuovoElemento { stato: None, proprietario: None, dati, righe: None };
            let elemento = ordito_dati::elementi::crea_con_righe(lavoro, stato, modello, chi, c, nuovo).await?;
            let n = NuovoNodo { elemento, padre: risolvi(nati, p.padre), codice: p.codice, ordine: p.ordine };
            let nodo = ordito_albero::aggiungi_nodo(lavoro, modello, chi, a.id, n).await?;
            nati.insert(pid, nodo);
            elementi_nati.insert(pid, elemento);
            Ok(())
        }
        TipoDiProposta::NodoChiuso => {
            let nodo = bersaglio.unwrap_or_default();
            esigi_nell_albero(lavoro.tx(), "select albero from albero_nodo where id = $1", nodo, a.id, "Il nodo").await?;
            ordito_albero::chiudi_nodo(lavoro, chi, nodo).await.map(|_| ())
        }
        TipoDiProposta::IndicatoreNuovo => {
            let nodo = bersaglio.unwrap_or_default();
            esigi_nell_albero(lavoro.tx(), "select albero from albero_nodo where id = $1", nodo, a.id, "Il nodo").await?;
            let id = crate::crea_in(lavoro, chi, nodo, p.indicatore.unwrap_or_else(|| unreachable!("la forma lo vuole"))).await?;
            nati.insert(pid, id);
            Ok(())
        }
        TipoDiProposta::IndicatoreModifica => {
            let id = bersaglio.unwrap_or_default();
            esigi_indicatore(lavoro.tx(), id, a.id).await?;
            crate::modifica_in(lavoro, chi, id, p.modifica.unwrap_or_else(|| unreachable!("la forma lo vuole"))).await
        }
        TipoDiProposta::IndicatoreChiuso => {
            let id = bersaglio.unwrap_or_default();
            esigi_indicatore(lavoro.tx(), id, a.id).await?;
            crate::chiudi_in(lavoro, chi, id).await
        }
        TipoDiProposta::Target => {
            let id = bersaglio.unwrap_or_default();
            esigi_indicatore(lavoro.tx(), id, a.id).await?;
            let periodo = p.periodo.unwrap_or_default();
            let ora: Option<(Option<f64>, Option<String>)> = sqlx::query_as("select consuntivo::float8, motivazione from valore where indicatore = $1 and periodo = $2")
                .bind(id)
                .bind(periodo)
                .fetch_optional(&mut **lavoro.tx())
                .await?;
            let (consuntivo, motivazione) = ora.unwrap_or((None, None));
            crate::scrivi_valore_in(lavoro, chi, id, periodo, Some(p.target), consuntivo, motivazione).await
        }
        TipoDiProposta::PesoNodo => {
            let nodo = bersaglio.unwrap_or_default();
            esigi_nell_albero(lavoro.tx(), "select albero from albero_nodo where id = $1", nodo, a.id, "Il nodo").await?;
            crate::raggiungimento::peso_in(lavoro, chi, nodo, p.peso.unwrap_or(1.0)).await
        }
    }
}

async fn esigi_nell_albero(tx: &mut Transaction<'static, Postgres>, sql: &'static str, id: Uuid, albero: Uuid, che: &str) -> Esito<()> {
    let r: Option<(Uuid,)> = sqlx::query_as(sql).bind(id).fetch_optional(&mut **tx).await?;
    match r {
        Some((a,)) if a == albero => Ok(()),
        Some(_) => Err(Errore::regola("variazione.bersaglio", format!("{che} sta in un altro albero"))),
        None => Err(Errore::NonTrovato(format!("{che} non c'è"))),
    }
}

async fn esigi_indicatore(tx: &mut Transaction<'static, Postgres>, id: Uuid, albero: Uuid) -> Esito<()> {
    esigi_nell_albero(tx, "select n.albero from indicatore i join albero_nodo n on n.id = i.nodo where i.id = $1", id, albero, "L'indicatore").await
}
