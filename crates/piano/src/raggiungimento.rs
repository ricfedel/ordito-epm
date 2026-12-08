//! Il raggiungimento, le forzature e la relazione (R3c, `PIANO.md` §6).
//!
//! - **Di un valore** (in percentuale, da 0 a 100): 100 se il consuntivo non è fuori target; altrimenti, secondo
//!   l'andamento, consuntivo su target (crescente), target su consuntivo (decrescente), uno meno lo scarto relativo
//!   (stabile). Contano i valori con target e consuntivo, validati.
//! - **Di un indicatore**: la media dei suoi periodi che hanno un raggiungimento.
//! - **Di un nodo**: la media pesata dei suoi indicatori aperti e dei figli aperti che hanno un raggiungimento, coi loro
//!   pesi (1 se nessuno lo dice); con peso totale zero, nessuno.
//! - **Le forzature**: su un nodo o un indicatore, un raggiungimento voluto col motivo, proposto e poi validato o
//!   respinto (il motivo anche qui) da chi valida i valori. Una forzatura validata prende il posto del calcolato, anche
//!   nel conto del padre; una nuova sullo stesso nodo o indicatore supera quella di prima. Si propongono nelle fasi che
//!   aprono `_consuntivi`.
//! - **La relazione** legge il piano all'ultima revisione dell'esercizio (quella prima della fine dell'anno, o un'altra
//!   con `alla`), con i consuntivi di adesso, il raggiungimento e le forzature.

use std::collections::HashMap;

use axum::Json;
use axum::extract::{Path, Query, State};
use chrono::{DateTime, NaiveDate, Utc};
use ordito_base::Chi;
use ordito_base::errore::{Corpo, Errore, Esito};
use ordito_base::permessi::Azione;
use ordito_dati::Stato;
use ordito_dati::storia::{Lavoro, Motivo};
use ordito_ente::{Calendario, Persone};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use sqlx::{PgConnection, Postgres, Transaction};
use utoipa::{IntoParams, ToSchema};
use utoipa_axum::router::OpenApiRouter;
use utoipa_axum::routes;
use uuid::Uuid;

use crate::storia::{PianoAllaRevisione, piano_alla};
use crate::{Andamento, CONSUNTIVI, ETICHETTA, IndicatoreDelPiano, RISORSA, StatoDelValore, TARGET, scostamento};

pub fn rotte() -> OpenApiRouter<Stato> {
    OpenApiRouter::new()
        .routes(routes!(raggiungimento))
        .routes(routes!(relazione))
        .routes(routes!(forzature))
        .routes(routes!(proponi_forzatura))
        .routes(routes!(valida_forzatura))
        .routes(routes!(respingi_forzatura))
        .routes(routes!(scrivi_peso))
}

// ---------------------------------------------------------------------------------------------------------------
// Il contratto
// ---------------------------------------------------------------------------------------------------------------

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum StatoDellaForzatura {
    Proposta,
    Validata,
    Respinta,
    /// Una forzatura più recente sullo stesso nodo o indicatore ha preso il suo posto.
    Superata,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ForzaturaDelPiano {
    pub id: Uuid,
    pub nodo: Option<Uuid>,
    pub indicatore: Option<Uuid>,
    /// In percentuale.
    pub raggiungimento: f64,
    pub motivo: String,
    pub stato: StatoDellaForzatura,
    /// Perché è stata respinta.
    pub rifiuto: Option<String>,
    #[serde(serialize_with = "ordito_base::tempo::istante")]
    #[schema(value_type = String)]
    pub creata_il: DateTime<Utc>,
    pub creata_da: Option<String>,
    #[serde(serialize_with = "ordito_base::tempo::istante_opzionale")]
    #[schema(value_type = Option<String>)]
    pub chiusa_il: Option<DateTime<Utc>>,
    pub chiusa_da: Option<String>,
}

/// Il raggiungimento di un nodo o di un indicatore: quello calcolato e quello che vale, che con una forzatura validata
/// è il suo. `forzatura` è l'ultima proposta o validata.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RaggiungimentoDiUnaVoce {
    /// Il nodo, o il nodo dell'indicatore.
    pub nodo: Uuid,
    pub indicatore: Option<Uuid>,
    pub peso: f64,
    pub calcolato: Option<f64>,
    pub effettivo: Option<f64>,
    pub forzatura: Option<ForzaturaDelPiano>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RaggiungimentoDelPiano {
    pub albero: Uuid,
    /// I nodi nell'ordine dell'albero.
    pub nodi: Vec<RaggiungimentoDiUnaVoce>,
    pub indicatori: Vec<RaggiungimentoDiUnaVoce>,
}

/// La relazione: il piano all'ultima revisione dell'esercizio, coi consuntivi di adesso, e il raggiungimento.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RelazioneDelPiano {
    pub piano: PianoAllaRevisione,
    pub raggiungimento: RaggiungimentoDelPiano,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
#[serde(deny_unknown_fields)]
pub struct RevisioneDellaRelazione {
    /// Senza, l'ultima revisione prima della fine dell'esercizio (o l'ultima, se l'esercizio non è finito).
    pub alla: Option<i64>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct NuovaForzatura {
    /// Il nodo o l'indicatore, uno dei due.
    pub nodo: Option<Uuid>,
    pub indicatore: Option<Uuid>,
    /// In percentuale, da 0 a 100.
    pub raggiungimento: f64,
    pub motivo: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct RifiutoDellaForzatura {
    pub motivo: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct PesoDelNodo {
    pub peso: f64,
}

// ---------------------------------------------------------------------------------------------------------------
// I conti
// ---------------------------------------------------------------------------------------------------------------

/// Il raggiungimento di un valore con target e consuntivo, in percentuale.
pub fn del_valore(andamento: Andamento, target: f64, consuntivo: f64, tolleranza: f64, decimali: i16) -> f64 {
    if !scostamento(andamento, target, consuntivo, tolleranza, decimali).1 {
        return 100.0;
    }
    let r = match andamento {
        Andamento::Crescente if target > 0.0 => consuntivo / target,
        Andamento::Decrescente if consuntivo > 0.0 => target / consuntivo,
        Andamento::Stabile if target != 0.0 => 1.0 - (consuntivo - target).abs() / target.abs(),
        _ => 0.0,
    };
    (r * 100.0).clamp(0.0, 100.0)
}

/// Il raggiungimento di un indicatore: la media dei periodi validati con target e consuntivo.
pub fn dell_indicatore(i: &IndicatoreDelPiano) -> Option<f64> {
    let r: Vec<f64> = i
        .valori
        .iter()
        .filter(|v| v.stato == StatoDelValore::Validato)
        .filter_map(|v| Some(del_valore(i.andamento, v.target?, v.consuntivo?, i.tolleranza, i.decimali)))
        .collect();
    (!r.is_empty()).then(|| r.iter().sum::<f64>() / r.len() as f64)
}

/// Un nodo per il conto.
pub struct NodoPerIlConto {
    pub id: Uuid,
    pub padre: Option<Uuid>,
    pub profondita: i32,
    pub chiuso: bool,
    pub peso: f64,
}

/// I conti di un piano: per nodo e per indicatore, calcolato ed effettivo.
#[derive(Debug, Default)]
pub struct Conti {
    pub nodi: HashMap<Uuid, (Option<f64>, Option<f64>)>,
    pub indicatori: HashMap<Uuid, (Option<f64>, Option<f64>)>,
}

fn arrotonda(x: f64) -> f64 {
    (x * 10.0).round() / 10.0
}

/// Il raggiungimento di tutto il piano, dalle foglie alla radice; `forzati` sono le forzature validate (nodo o
/// indicatore → valore).
pub fn calcola(nodi: &[NodoPerIlConto], indicatori: &[IndicatoreDelPiano], forzati: &HashMap<Uuid, f64>) -> Conti {
    let mut conti = Conti::default();
    // Le parti di ogni nodo: (valore effettivo, peso).
    let mut parti: HashMap<Uuid, Vec<(f64, f64)>> = HashMap::new();
    for i in indicatori {
        let calcolato = dell_indicatore(i).map(arrotonda);
        let effettivo = forzati.get(&i.id).copied().or(calcolato);
        conti.indicatori.insert(i.id, (calcolato, effettivo));
        if let (false, Some(e)) = (i.chiuso, effettivo) {
            parti.entry(i.nodo).or_default().push((e, i.peso));
        }
    }
    let mut ordine: Vec<&NodoPerIlConto> = nodi.iter().collect();
    ordine.sort_by_key(|n| std::cmp::Reverse(n.profondita));
    for n in ordine {
        let p = parti.remove(&n.id).unwrap_or_default();
        let peso: f64 = p.iter().map(|(_, w)| w).sum();
        let calcolato = (peso > 0.0).then(|| arrotonda(p.iter().map(|(v, w)| v * w).sum::<f64>() / peso));
        let effettivo = forzati.get(&n.id).copied().or(calcolato);
        conti.nodi.insert(n.id, (calcolato, effettivo));
        if let (false, Some(padre), Some(e)) = (n.chiuso, n.padre, effettivo) {
            parti.entry(padre).or_default().push((e, n.peso));
        }
    }
    conti
}

// ---------------------------------------------------------------------------------------------------------------
// Le letture
// ---------------------------------------------------------------------------------------------------------------

fn esigi_lettura(chi: &Chi) -> Esito<()> {
    chi.ruolo.esigi(Azione::Leggere, ordito_albero::RISORSA, ordito_albero::ETICHETTA)?;
    chi.ruolo.esigi(Azione::Leggere, RISORSA, ETICHETTA)
}

type RigaForzatura = (Uuid, Option<Uuid>, Option<Uuid>, f64, String, String, Option<String>, DateTime<Utc>, Option<String>, Option<DateTime<Utc>>, Option<String>);
const FORZATURA: &str = "select f.id, f.nodo, f.indicatore, f.raggiungimento::float8, f.motivo, f.stato, f.rifiuto, f.creata_il, c.nome_completo, f.chiusa_il, d.nome_completo
                           from forzatura f left join base.utente c on c.id = f.creata_da left join base.utente d on d.id = f.chiusa_da";

fn forzatura((id, nodo, indicatore, raggiungimento, motivo, stato, rifiuto, creata_il, creata_da, chiusa_il, chiusa_da): RigaForzatura) -> ForzaturaDelPiano {
    let stato = match stato.as_str() {
        "validata" => StatoDellaForzatura::Validata,
        "respinta" => StatoDellaForzatura::Respinta,
        "superata" => StatoDellaForzatura::Superata,
        _ => StatoDellaForzatura::Proposta,
    };
    ForzaturaDelPiano { id, nodo, indicatore, raggiungimento, motivo, stato, rifiuto, creata_il, creata_da, chiusa_il, chiusa_da }
}

/// Le forzature dei nodi e degli indicatori di un albero, dalla più recente.
async fn forzature_dell_albero(db: &mut PgConnection, albero: Uuid) -> Esito<Vec<ForzaturaDelPiano>> {
    let righe: Vec<RigaForzatura> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "{FORZATURA} where f.nodo in (select id from albero_nodo where albero = $1)
            or f.indicatore in (select i.id from indicatore i join albero_nodo n on n.id = i.nodo where n.albero = $1)
          order by f.creata_il desc, f.id"
    )))
    .bind(albero)
    .fetch_all(&mut *db)
    .await?;
    Ok(righe.into_iter().map(forzatura).collect())
}

/// Il raggiungimento coi nodi e gli indicatori dati, e le forzature di oggi.
async fn componi(db: &mut PgConnection, albero: Uuid, nodi: &[NodoPerIlConto], indicatori: &[IndicatoreDelPiano]) -> Esito<RaggiungimentoDelPiano> {
    let tutte = forzature_dell_albero(db, albero).await?;
    let mut validate: HashMap<Uuid, f64> = HashMap::new();
    let mut ultime: HashMap<Uuid, ForzaturaDelPiano> = HashMap::new();
    for f in &tutte {
        let Some(chiave) = f.nodo.or(f.indicatore) else { continue };
        if f.stato == StatoDellaForzatura::Validata {
            validate.entry(chiave).or_insert(f.raggiungimento);
        }
        if matches!(f.stato, StatoDellaForzatura::Validata | StatoDellaForzatura::Proposta) {
            ultime.entry(chiave).or_insert_with(|| f.clone());
        }
    }
    let conti = calcola(nodi, indicatori, &validate);
    let voce = |nodo: Uuid, indicatore: Option<Uuid>, peso: f64, c: Option<&(Option<f64>, Option<f64>)>, ultime: &mut HashMap<Uuid, ForzaturaDelPiano>| {
        let (calcolato, effettivo) = c.copied().unwrap_or((None, None));
        RaggiungimentoDiUnaVoce { nodo, indicatore, peso, calcolato, effettivo, forzatura: ultime.remove(&indicatore.unwrap_or(nodo)) }
    };
    let nodi = nodi.iter().map(|n| voce(n.id, None, n.peso, conti.nodi.get(&n.id), &mut ultime)).collect();
    let indicatori = indicatori.iter().map(|i| voce(i.nodo, Some(i.id), i.peso, conti.indicatori.get(&i.id), &mut ultime)).collect();
    Ok(RaggiungimentoDelPiano { albero, nodi, indicatori })
}

/// Il raggiungimento del piano di adesso.
#[utoipa::path(get, path = "/api/piano/alberi/{albero}/raggiungimento", tag = "piano", operation_id = "pianoRaggiungimento", params(("albero" = Uuid, Path)),
    responses((status = 200, body = RaggiungimentoDelPiano), (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail)))]
async fn raggiungimento(State(stato): State<Stato>, chi: Chi, Path(albero): Path<Uuid>) -> Esito<Json<RaggiungimentoDelPiano>> {
    esigi_lettura(&chi)?;
    let mut db = stato.db.acquire().await?;
    Ok(Json(dell_albero(&mut db, albero).await?))
}

/// Il raggiungimento di adesso di un albero: dei nodi e degli indicatori, calcolato ed effettivo. Lo usa anche la
/// valutazione individuale, per gli obiettivi di una scheda.
pub async fn dell_albero(db: &mut PgConnection, albero: Uuid) -> Esito<RaggiungimentoDelPiano> {
    ordito_albero::albero_di_esercizio(&mut *db, albero).await?;
    type Riga = (Uuid, Option<Uuid>, i32, bool, Option<f64>);
    let righe: Vec<Riga> = sqlx::query_as(
        "select n.id, n.padre, n.profondita, n.chiuso_il is not null, p.peso::float8 from albero_nodo n left join peso_nodo p on p.nodo = n.id
          where n.albero = $1 order by n.posizione",
    )
    .bind(albero)
    .fetch_all(&mut *db)
    .await?;
    let nodi: Vec<NodoPerIlConto> = righe.into_iter().map(|(id, padre, profondita, chiuso, peso)| NodoPerIlConto { id, padre, profondita, chiuso, peso: peso.unwrap_or(1.0) }).collect();
    let indicatori = crate::indicatori(&mut *db, "n.albero = $1", albero).await?;
    componi(&mut *db, albero, &nodi, &indicatori).await
}

/// L'ultima revisione prima della fine dell'esercizio dell'albero; se l'esercizio non è finito, l'ultima.
async fn revisione_della_relazione(db: &mut PgConnection, esercizio: Uuid) -> Esito<i64> {
    let mut fine: Option<NaiveDate> = None;
    if let Some(schema) = ordito_dati::tabelle::schema_del_prodotto(&mut *db).await? {
        let s = ordito_dati::tabelle::q(&schema);
        fine = sqlx::query_scalar(sqlx::AssertSqlSafe(format!("select al from {s}.esercizi where id = $1"))).bind(esercizio).fetch_optional(&mut *db).await?.flatten();
    }
    let r: Option<i64> = sqlx::query_scalar("select max(id) from revisione where $1::date is null or quando < ($1::date + 1)::timestamptz").bind(fine).fetch_one(&mut *db).await?;
    Ok(r.unwrap_or(1))
}

/// La relazione: il piano all'ultima revisione dell'esercizio, coi consuntivi di adesso, il raggiungimento e le
/// forzature.
#[utoipa::path(get, path = "/api/piano/alberi/{albero}/relazione", tag = "piano", operation_id = "pianoRelazione",
    params(("albero" = Uuid, Path), RevisioneDellaRelazione),
    responses((status = 200, body = RelazioneDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail)))]
async fn relazione(State(stato): State<Stato>, chi: Chi, Path(albero): Path<Uuid>, Query(q): Query<RevisioneDellaRelazione>) -> Esito<Json<RelazioneDelPiano>> {
    esigi_lettura(&chi)?;
    if q.alla.is_some_and(|r| r < 1) {
        return Err(Errore::campo("alla", "La revisione parte da 1"));
    }
    let modello = stato.modello().await?;
    let mut db = stato.db.acquire().await?;
    let a = ordito_albero::albero_di_esercizio(&mut db, albero).await?;
    let alla = match q.alla {
        Some(r) => r,
        None => revisione_della_relazione(&mut db, a.esercizio).await?,
    };
    let piano = piano_alla(&mut db, &modello, &chi, albero, alla, true).await?;
    let nodi: Vec<NodoPerIlConto> = piano.nodi.iter().map(|n| NodoPerIlConto { id: n.id, padre: n.padre, profondita: n.profondita, chiuso: n.chiuso, peso: n.peso }).collect();
    let raggiungimento = componi(&mut db, albero, &nodi, &piano.indicatori).await?;
    Ok(Json(RelazioneDelPiano { piano, raggiungimento }))
}

#[utoipa::path(get, path = "/api/piano/alberi/{albero}/forzature", tag = "piano", operation_id = "pianoForzature", params(("albero" = Uuid, Path)),
    responses((status = 200, body = Vec<ForzaturaDelPiano>), (status = 403, body = ordito_base::errore::ProblemDetail)))]
async fn forzature(State(stato): State<Stato>, chi: Chi, Path(albero): Path<Uuid>) -> Esito<Json<Vec<ForzaturaDelPiano>>> {
    esigi_lettura(&chi)?;
    Ok(Json(forzature_dell_albero(&mut *stato.db.acquire().await?, albero).await?))
}

// ---------------------------------------------------------------------------------------------------------------
// Le scritture
// ---------------------------------------------------------------------------------------------------------------

async fn una_forzatura(db: &mut PgConnection, id: Uuid) -> Esito<ForzaturaDelPiano> {
    let r: Option<RigaForzatura> = sqlx::query_as(sqlx::AssertSqlSafe(format!("{FORZATURA} where f.id = $1"))).bind(id).fetch_optional(&mut *db).await?;
    r.map(forzatura).ok_or_else(|| Errore::NonTrovato("La forzatura non c'è".into()))
}

async fn foto_forzatura(tx: &mut Transaction<'static, Postgres>, id: Uuid) -> Esito<Option<Value>> {
    Ok(sqlx::query_scalar(
        "select jsonb_build_object('nodo', nodo, 'indicatore', indicatore, 'raggiungimento', raggiungimento, 'motivo', motivo, 'stato', stato, 'rifiuto', rifiuto)
           from forzatura where id = $1",
    )
    .bind(id)
    .fetch_optional(&mut **tx)
    .await?)
}

/// L'esercizio del nodo (o del nodo dell'indicatore), che deve essere aperto.
async fn esercizio_di(tx: &mut Transaction<'static, Postgres>, nodo: Option<Uuid>, indicatore: Option<Uuid>) -> Esito<Uuid> {
    let n = match (nodo, indicatore) {
        (Some(n), None) => n,
        (None, Some(i)) => {
            let r: Option<(Uuid,)> = sqlx::query_as("select nodo from indicatore where id = $1").bind(i).fetch_optional(&mut **tx).await?;
            r.ok_or_else(|| Errore::NonTrovato("L'indicatore non c'è".into()))?.0
        }
        _ => return Err(Errore::campo("nodo", "Il nodo o l'indicatore, uno dei due")),
    };
    let nd = ordito_albero::nodo_di_esercizio(tx, n).await?.ok_or_else(|| Errore::NonTrovato("Il nodo non c'è".into()))?;
    Ok(nd.esercizio)
}

async fn esigi_quando_e_chi(tx: &mut Transaction<'static, Postgres>, chi: &Chi, esercizio: Uuid, risorsa: &str, azione: Azione) -> Esito<()> {
    chi.ruolo.esigi(azione, RISORSA, ETICHETTA)?;
    let etichetta = if risorsa == TARGET { "Target del piano" } else { "Consuntivi del piano" };
    Calendario::default().esigi_risorsa(tx, risorsa, etichetta, esercizio).await?;
    Persone::esigi_su_risorsa(tx, chi, esercizio, RISORSA, ETICHETTA, azione).await
}

fn testo(s: Option<String>) -> Option<String> {
    s.map(|s| s.trim().to_owned()).filter(|s| !s.is_empty())
}

/// Propone una forzatura: il motivo è obbligatorio. Una proposta di prima sullo stesso nodo o indicatore è superata.
#[utoipa::path(post, path = "/api/piano/forzature", tag = "piano", operation_id = "pianoForzaturaProponi", request_body = NuovaForzatura,
    responses((status = 200, body = ForzaturaDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail)))]
async fn proponi_forzatura(State(stato): State<Stato>, chi: Chi, Corpo(n): Corpo<NuovaForzatura>) -> Esito<Json<ForzaturaDelPiano>> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    if !(n.raggiungimento.is_finite() && (0.0..=100.0).contains(&n.raggiungimento)) {
        return Err(Errore::campo("raggiungimento", "Da 0 a 100"));
    }
    let Some(motivo) = testo(n.motivo) else {
        return Err(Errore::campo("motivo", "Una forzatura vuole il motivo"));
    };
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    let esercizio = esercizio_di(lavoro.tx(), n.nodo, n.indicatore).await?;
    esigi_quando_e_chi(lavoro.tx(), &chi, esercizio, CONSUNTIVI, Azione::Modificare).await?;
    supera(&mut lavoro, n.nodo, n.indicatore, "proposta").await?;
    let id = Uuid::new_v4();
    sqlx::query("insert into forzatura (id, nodo, indicatore, raggiungimento, motivo, creata_da) values ($1, $2, $3, $4, $5, $6)")
        .bind(id)
        .bind(n.nodo)
        .bind(n.indicatore)
        .bind(n.raggiungimento)
        .bind(&motivo)
        .bind(chi.id)
        .execute(&mut **lavoro.tx())
        .await?;
    let dopo = foto_forzatura(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("forzatura", &id.to_string(), None, dopo.as_ref()).await?;
    lavoro.chiudi().await?;
    Ok(Json(una_forzatura(&mut *stato.db.acquire().await?, id).await?))
}

/// Le forzature nello stato `stato` sullo stesso nodo o indicatore diventano superate.
async fn supera(lavoro: &mut Lavoro<'_>, nodo: Option<Uuid>, indicatore: Option<Uuid>, stato: &str) -> Esito<()> {
    let ids: Vec<Uuid> = sqlx::query_scalar("select id from forzatura where nodo is not distinct from $1 and indicatore is not distinct from $2 and stato = $3 for update")
        .bind(nodo)
        .bind(indicatore)
        .bind(stato)
        .fetch_all(&mut **lavoro.tx())
        .await?;
    for id in ids {
        let prima = foto_forzatura(lavoro.tx(), id).await?;
        sqlx::query("update forzatura set stato = 'superata' where id = $1").bind(id).execute(&mut **lavoro.tx()).await?;
        let dopo = foto_forzatura(lavoro.tx(), id).await?;
        lavoro.storia_risorsa("forzatura", &id.to_string(), prima.as_ref(), dopo.as_ref()).await?;
    }
    Ok(())
}

/// Valida o respinge una forzatura proposta.
async fn chiudi_forzatura(stato: &Stato, chi: &Chi, id: Uuid, rifiuto: Option<String>) -> Esito<ForzaturaDelPiano> {
    chi.ruolo.esigi(Azione::Promuovere, RISORSA, ETICHETTA)?;
    let mut lavoro = Lavoro::apri(stato, chi, Motivo::Modifica, None).await?;
    let r: Option<(Option<Uuid>, Option<Uuid>, String)> =
        sqlx::query_as("select nodo, indicatore, stato from forzatura where id = $1 for update").bind(id).fetch_optional(&mut **lavoro.tx()).await?;
    let (nodo, indicatore, s) = r.ok_or_else(|| Errore::NonTrovato("La forzatura non c'è".into()))?;
    if s != "proposta" {
        return Err(Errore::Conflitto(format!("La forzatura è {s}: si valida o si respinge solo una proposta")));
    }
    let esercizio = esercizio_di(lavoro.tx(), nodo, indicatore).await?;
    esigi_quando_e_chi(lavoro.tx(), chi, esercizio, CONSUNTIVI, Azione::Promuovere).await?;
    if rifiuto.is_none() {
        supera(&mut lavoro, nodo, indicatore, "validata").await?;
    }
    let prima = foto_forzatura(lavoro.tx(), id).await?;
    sqlx::query("update forzatura set stato = $2, rifiuto = $3, chiusa_il = now(), chiusa_da = $4 where id = $1")
        .bind(id)
        .bind(if rifiuto.is_some() { "respinta" } else { "validata" })
        .bind(&rifiuto)
        .bind(chi.id)
        .execute(&mut **lavoro.tx())
        .await?;
    let dopo = foto_forzatura(lavoro.tx(), id).await?;
    lavoro.storia_risorsa("forzatura", &id.to_string(), prima.as_ref(), dopo.as_ref()).await?;
    lavoro.chiudi().await?;
    una_forzatura(&mut *stato.db.acquire().await?, id).await
}

#[utoipa::path(post, path = "/api/piano/forzature/{id}/valida", tag = "piano", operation_id = "pianoForzaturaValida", params(("id" = Uuid, Path)),
    responses((status = 200, body = ForzaturaDelPiano), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail)))]
async fn valida_forzatura(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>) -> Esito<Json<ForzaturaDelPiano>> {
    chiudi_forzatura(&stato, &chi, id, None).await.map(Json)
}

#[utoipa::path(post, path = "/api/piano/forzature/{id}/respingi", tag = "piano", operation_id = "pianoForzaturaRespingi", params(("id" = Uuid, Path)),
    request_body = RifiutoDellaForzatura,
    responses((status = 200, body = ForzaturaDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail)))]
async fn respingi_forzatura(State(stato): State<Stato>, chi: Chi, Path(id): Path<Uuid>, Corpo(r): Corpo<RifiutoDellaForzatura>) -> Esito<Json<ForzaturaDelPiano>> {
    let Some(motivo) = testo(r.motivo) else {
        return Err(Errore::campo("motivo", "Per respingere serve il motivo"));
    };
    chiudi_forzatura(&stato, &chi, id, Some(motivo)).await.map(Json)
}

/// Il peso di un nodo nel lavoro di chi lo scrive (anche una variazione): nelle fasi che aprono `_target`.
pub(crate) async fn peso_in(lavoro: &mut Lavoro<'_>, chi: &Chi, nodo: Uuid, peso: f64) -> Esito<()> {
    chi.ruolo.esigi(Azione::Modificare, RISORSA, ETICHETTA)?;
    if !(peso.is_finite() && peso >= 0.0) {
        return Err(Errore::campo("peso", "Il peso non è negativo"));
    }
    let nd = ordito_albero::nodo_di_esercizio(lavoro.tx(), nodo).await?.ok_or_else(|| Errore::NonTrovato("Il nodo non c'è".into()))?;
    if nd.chiuso {
        return Err(Errore::regola("piano.chiuso", format!("Il nodo {} è chiuso", nd.codice)));
    }
    esigi_quando_e_chi(lavoro.tx(), chi, nd.esercizio, TARGET, Azione::Modificare).await?;
    let prima: Option<f64> = sqlx::query_scalar("select peso::float8 from peso_nodo where nodo = $1 for update").bind(nodo).fetch_optional(&mut **lavoro.tx()).await?;
    sqlx::query("insert into peso_nodo (nodo, peso) values ($1, $2) on conflict (nodo) do update set peso = excluded.peso").bind(nodo).bind(peso).execute(&mut **lavoro.tx()).await?;
    let prima = json!({ "peso": prima.unwrap_or(1.0) });
    lavoro.storia_risorsa("peso_nodo", &nodo.to_string(), Some(&prima), Some(&json!({ "peso": peso }))).await
}

/// Il peso di un nodo fra i fratelli, nel raggiungimento del padre.
#[utoipa::path(put, path = "/api/piano/nodi/{nodo}/peso", tag = "piano", operation_id = "pianoNodoPeso", params(("nodo" = Uuid, Path)), request_body = PesoDelNodo,
    responses((status = 204), (status = 400, body = ordito_base::errore::ProblemDetail), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail), (status = 409, body = ordito_base::errore::ProblemDetail),
        (status = 422, body = ordito_base::errore::ProblemDetail)))]
async fn scrivi_peso(State(stato): State<Stato>, chi: Chi, Path(nodo): Path<Uuid>, Corpo(p): Corpo<PesoDelNodo>) -> Esito<axum::http::StatusCode> {
    let mut lavoro = Lavoro::apri(&stato, &chi, Motivo::Modifica, None).await?;
    peso_in(&mut lavoro, &chi, nodo, p.peso).await?;
    lavoro.chiudi().await?;
    Ok(axum::http::StatusCode::NO_CONTENT)
}

#[cfg(test)]
mod prove {
    use super::*;
    use crate::{Periodicita, ValoreDelPeriodo};

    #[test]
    fn il_raggiungimento_di_un_valore() {
        let casi = [
            (Andamento::Crescente, 100.0, 120.0, 0.0, 100.0),
            (Andamento::Crescente, 100.0, 80.0, 0.0, 80.0),
            (Andamento::Crescente, 100.0, 95.0, 5.0, 100.0),
            (Andamento::Crescente, 0.0, -1.0, 0.0, 0.0),
            (Andamento::Decrescente, 20.0, 25.0, 0.0, 80.0),
            (Andamento::Decrescente, 20.0, 15.0, 0.0, 100.0),
            (Andamento::Stabile, 50.0, 60.0, 0.0, 80.0),
            (Andamento::Stabile, 50.0, 200.0, 0.0, 0.0),
        ];
        for (a, t, c, tol, atteso) in casi {
            assert_eq!(del_valore(a, t, c, tol, 2), atteso, "{a:?} {t} {c} {tol}");
        }
    }

    fn indicatore(id: u128, nodo: u128, peso: f64, valori: &[(f64, f64, StatoDelValore)]) -> IndicatoreDelPiano {
        IndicatoreDelPiano {
            id: Uuid::from_u128(id),
            nodo: Uuid::from_u128(nodo),
            codice: "I".into(),
            nome: "I".into(),
            unita: String::new(),
            andamento: Andamento::Crescente,
            periodicita: Periodicita::Semestrale,
            decimali: 0,
            base: None,
            tolleranza: 0.0,
            peso,
            ordine: 1,
            chiuso: false,
            validazione: true,
            valori: valori
                .iter()
                .enumerate()
                .map(|(k, (t, c, s))| ValoreDelPeriodo {
                    periodo: k as i16 + 1,
                    etichetta: String::new(),
                    target: Some(*t),
                    consuntivo: Some(*c),
                    scostamento: None,
                    fuori_target: false,
                    motivazione: None,
                    stato: *s,
                    motivo: None,
                })
                .collect(),
        }
    }

    #[test]
    fn la_media_pesata_dalle_foglie_alla_radice() {
        use StatoDelValore::*;
        let n = |id: u128, padre: Option<u128>, profondita: i32, peso: f64| NodoPerIlConto { id: Uuid::from_u128(id), padre: padre.map(Uuid::from_u128), profondita, chiuso: false, peso };
        // 1 ← 2 (peso 3), 3 (peso 1); su 2 due indicatori (pesi 1 e 3), su 3 uno.
        let nodi = [n(1, None, 0, 1.0), n(2, Some(1), 1, 3.0), n(3, Some(1), 1, 1.0)];
        let indicatori = [
            // 80 e 100: media 90; il secondo periodo proposto non conta per il terzo.
            indicatore(10, 2, 1.0, &[(100.0, 80.0, Validato), (100.0, 100.0, Validato)]),
            indicatore(11, 2, 3.0, &[(100.0, 50.0, Validato), (100.0, 0.0, Proposto)]),
            indicatore(12, 3, 1.0, &[(100.0, 100.0, Validato)]),
        ];
        let conti = calcola(&nodi, &indicatori, &HashMap::new());
        let v = |id: u128| conti.nodi[&Uuid::from_u128(id)].1;
        // Nodo 2: (90·1 + 50·3) / 4 = 60; nodo 3: 100; radice: (60·3 + 100·1) / 4 = 70.
        assert_eq!((v(2), v(3), v(1)), (Some(60.0), Some(100.0), Some(70.0)));
        // Una forzatura validata sul nodo 2 vale anche per la radice.
        let conti = calcola(&nodi, &indicatori, &HashMap::from([(Uuid::from_u128(2), 100.0)]));
        assert_eq!((conti.nodi[&Uuid::from_u128(2)], conti.nodi[&Uuid::from_u128(1)].1), ((Some(60.0), Some(100.0)), Some(100.0)));
        // Peso zero: il nodo non conta; senza parti, nessun raggiungimento.
        let nodi = [n(1, None, 0, 1.0), n(2, Some(1), 1, 0.0), n(4, Some(1), 1, 1.0)];
        let conti = calcola(&nodi, &indicatori[..2], &HashMap::new());
        assert_eq!((conti.nodi[&Uuid::from_u128(1)].1, conti.nodi[&Uuid::from_u128(4)].1), (None, None));
    }
}
