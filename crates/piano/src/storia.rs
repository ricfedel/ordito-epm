//! La storia del piano (R3a, `PIANO.md` §6): il piano com'era a una revisione, il confronto fra due revisioni e le
//! revisioni che hanno toccato un albero.
//!
//! - **Com'era**: i nodi e gli indicatori dalle righe `albero_nodo`, `indicatore` e `valore` di `base.storia`, che ogni
//!   scrittura degli alberi e del piano lascia nel suo `Lavoro`; gli elementi dal registro del motore. La posizione
//!   (`001.002`) si ricalcola da padre e ordine di allora. I valori nati vuoti con l'indicatore non hanno righe di
//!   storia: un periodo senza righe era vuoto.
//! - **Il confronto** dice i nodi e gli indicatori nati, chiusi o cambiati fra `da` e `a`: per i nodi la posizione, il
//!   padre e i campi dell'elemento; per gli indicatori la definizione e i target. I consuntivi non fanno parte del
//!   piano e non entrano.
//! - **La storia di un nodo** (R6): le revisioni che l'hanno toccato, dalla più recente, ciascuna coi suoi cambi: la
//!   posizione e la chiusura del nodo, i campi del suo elemento, il peso, i suoi indicatori e i loro valori. Ogni cambio
//!   è la differenza fra una riga di storia e quella prima della stessa risorsa; un nodo, un elemento o un indicatore
//!   nato dice solo che è nato. Un valore e un peso senza righe prima erano quelli di partenza (vuoto, 1).
//! - **Chi legge**: le risorse `_alberi` e `_piano`; i campi e il titolo di un elemento solo a chi legge la sua
//!   collezione, come nella lettura dell'albero.

use std::collections::{BTreeSet, HashMap};

use axum::Json;
use axum::extract::{Path, Query, State};
use chrono::{DateTime, Utc};
use ordito_base::Chi;
use ordito_base::errore::{Errore, Esito};
use ordito_base::permessi::Azione;
use ordito_dati::Stato;
use ordito_dati::modello::Modello;
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use sqlx::PgConnection;
use utoipa::{IntoParams, ToSchema};
use utoipa_axum::router::OpenApiRouter;
use utoipa_axum::routes;
use uuid::Uuid;

use crate::{IndicatoreDelPiano, Periodicita, RigaIndicatore, RigaValore, componi};

pub fn rotte() -> OpenApiRouter<Stato> {
    OpenApiRouter::new().routes(routes!(stato_alla)).routes(routes!(confronto)).routes(routes!(revisioni)).routes(routes!(del_nodo))
}

// ---------------------------------------------------------------------------------------------------------------
// Il contratto
// ---------------------------------------------------------------------------------------------------------------

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
#[serde(deny_unknown_fields)]
pub struct AllaRevisione {
    /// La revisione: il piano com'era subito dopo.
    pub alla: i64,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
#[serde(deny_unknown_fields)]
pub struct FraRevisioni {
    pub da: i64,
    pub a: i64,
}

/// Un nodo com'era a una revisione.
#[derive(Debug, Clone, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct NodoAllaRevisione {
    pub id: Uuid,
    pub padre: Option<Uuid>,
    pub elemento: Uuid,
    pub collezione: String,
    /// Senza, se chi legge non vede la collezione.
    pub titolo: Option<String>,
    pub codice: String,
    pub posizione: String,
    pub profondita: i32,
    pub ordine: i32,
    pub chiuso: bool,
    /// Il peso fra i fratelli nel raggiungimento del padre.
    pub peso: f64,
    /// I campi dell'elemento allora; senza, se chi legge non vede la collezione.
    #[schema(value_type = Option<HashMap<String, Value>>)]
    pub dati: Option<Map<String, Value>>,
}

/// Il piano di un albero com'era a una revisione: i nodi nell'ordine delle posizioni, gli indicatori coi valori.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct PianoAllaRevisione {
    pub albero: Uuid,
    pub revisione: i64,
    pub nodi: Vec<NodoAllaRevisione>,
    pub indicatori: Vec<IndicatoreDelPiano>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum CambioNelPiano {
    Nato,
    Chiuso,
    Cambiato,
}

/// Un campo cambiato fra due revisioni; per un target, anche il periodo.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CampoDelPiano {
    pub campo: String,
    pub periodo: Option<i16>,
    pub prima: Value,
    pub dopo: Value,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct NodoNelConfronto {
    pub nodo: Uuid,
    pub codice: String,
    /// La posizione alla revisione `a`.
    pub posizione: String,
    pub titolo: Option<String>,
    pub cambio: CambioNelPiano,
    /// I campi cambiati; per un nodo nato, vuoto.
    pub campi: Vec<CampoDelPiano>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct IndicatoreNelConfronto {
    pub indicatore: Uuid,
    pub nodo: Uuid,
    pub codice: String,
    pub nome: String,
    pub cambio: CambioNelPiano,
    pub campi: Vec<CampoDelPiano>,
}

/// Che cosa è cambiato nel piano fra due revisioni.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct ConfrontoDelPiano {
    pub da: i64,
    pub a: i64,
    pub nodi: Vec<NodoNelConfronto>,
    pub indicatori: Vec<IndicatoreNelConfronto>,
}

/// Una revisione che ha toccato l'albero: i suoi nodi, i loro elementi, i loro indicatori o i valori.
#[derive(Debug, Serialize, ToSchema, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct RevisioneDelPiano {
    pub revisione: i64,
    #[serde(serialize_with = "ordito_base::tempo::istante")]
    #[schema(value_type = String)]
    pub quando: DateTime<Utc>,
    pub autore: String,
    pub motivo: String,
    pub nota: Option<String>,
    /// Il nome di una variazione, e l'atto che l'ha adottata.
    pub nome: Option<String>,
    pub atto: Option<String>,
}

/// Di che cosa è un cambio nella storia di un nodo.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum ParteDelNodo {
    /// Il nodo nell'albero: codice, padre, ordine, chiusura.
    Nodo,
    /// I campi del suo elemento, e il suo stato.
    Elemento,
    /// Il peso fra i fratelli.
    Peso,
    /// La definizione di un suo indicatore.
    Indicatore,
    /// Un valore di un suo indicatore, per periodo.
    Valore,
}

/// Un cambio in una revisione: la parte, il campo, prima e dopo. `campo` è `nato` quando la parte nasce, e allora
/// `dopo` dice quale (il codice del nodo, il titolo dell'elemento, il nome dell'indicatore).
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CambioDelNodo {
    pub parte: ParteDelNodo,
    /// Per un indicatore o un valore: l'indicatore, col codice e il nome di adesso (o di quando c'era).
    pub indicatore: Option<Uuid>,
    pub codice: Option<String>,
    pub nome: Option<String>,
    pub campo: String,
    pub periodo: Option<i16>,
    pub prima: Value,
    pub dopo: Value,
}

/// Una revisione che ha toccato il nodo, coi suoi cambi.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RevisioneDelNodo {
    pub revisione: i64,
    #[serde(serialize_with = "ordito_base::tempo::istante")]
    #[schema(value_type = String)]
    pub quando: DateTime<Utc>,
    pub autore: String,
    pub motivo: String,
    pub nota: Option<String>,
    /// Il nome di una variazione, e l'atto che l'ha adottata.
    pub nome: Option<String>,
    pub atto: Option<String>,
    pub cambi: Vec<CambioDelNodo>,
}

/// La storia di un nodo, dalla revisione più recente.
#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct StoriaDelNodo {
    pub nodo: Uuid,
    pub albero: Uuid,
    pub codice: String,
    /// La collezione dell'elemento, per le etichette dei campi.
    pub collezione: String,
    pub revisioni: Vec<RevisioneDelNodo>,
}

// ---------------------------------------------------------------------------------------------------------------
// Le operazioni
// ---------------------------------------------------------------------------------------------------------------

fn esigi_lettura(chi: &Chi) -> Esito<()> {
    chi.ruolo.esigi(Azione::Leggere, ordito_albero::RISORSA, ordito_albero::ETICHETTA)?;
    chi.ruolo.esigi(Azione::Leggere, crate::RISORSA, crate::ETICHETTA)
}

fn esigi_revisione(campo: &str, r: i64) -> Esito<()> {
    if r < 1 {
        return Err(Errore::campo(campo, "La revisione parte da 1"));
    }
    Ok(())
}

/// Il piano di un albero com'era subito dopo la revisione `alla`.
#[utoipa::path(get, path = "/api/piano/alberi/{albero}/stato", tag = "piano", operation_id = "pianoAllaRevisione",
    params(("albero" = Uuid, Path), AllaRevisione),
    responses((status = 200, body = PianoAllaRevisione), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail)))]
async fn stato_alla(State(stato): State<Stato>, chi: Chi, Path(albero): Path<Uuid>, Query(q): Query<AllaRevisione>) -> Esito<Json<PianoAllaRevisione>> {
    esigi_lettura(&chi)?;
    esigi_revisione("alla", q.alla)?;
    let modello = stato.modello().await?;
    let mut db = stato.db.acquire().await?;
    Ok(Json(piano_alla(&mut db, &modello, &chi, albero, q.alla, false).await?))
}

/// Che cosa è cambiato nel piano di un albero fra le revisioni `da` e `a`.
#[utoipa::path(get, path = "/api/piano/alberi/{albero}/confronto", tag = "piano", operation_id = "pianoConfronto",
    params(("albero" = Uuid, Path), FraRevisioni),
    responses((status = 200, body = ConfrontoDelPiano), (status = 400, body = ordito_base::errore::ProblemDetail),
        (status = 403, body = ordito_base::errore::ProblemDetail), (status = 404, body = ordito_base::errore::ProblemDetail)))]
async fn confronto(State(stato): State<Stato>, chi: Chi, Path(albero): Path<Uuid>, Query(q): Query<FraRevisioni>) -> Esito<Json<ConfrontoDelPiano>> {
    esigi_lettura(&chi)?;
    esigi_revisione("da", q.da)?;
    esigi_revisione("a", q.a)?;
    if q.da >= q.a {
        return Err(Errore::campo("a", "La revisione «a» viene dopo «da»"));
    }
    let modello = stato.modello().await?;
    let mut db = stato.db.acquire().await?;
    let prima = piano_alla(&mut db, &modello, &chi, albero, q.da, false).await?;
    let dopo = piano_alla(&mut db, &modello, &chi, albero, q.a, false).await?;
    Ok(Json(confronta(&prima, &dopo)))
}

/// Le revisioni che hanno toccato l'albero, dalla più recente.
#[utoipa::path(get, path = "/api/piano/alberi/{albero}/revisioni", tag = "piano", operation_id = "pianoRevisioni",
    params(("albero" = Uuid, Path)),
    responses((status = 200, body = Vec<RevisioneDelPiano>), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail)))]
async fn revisioni(State(stato): State<Stato>, chi: Chi, Path(albero): Path<Uuid>) -> Esito<Json<Vec<RevisioneDelPiano>>> {
    esigi_lettura(&chi)?;
    let mut db = stato.db.acquire().await?;
    ordito_albero::albero_di_esercizio(&mut db, albero).await?;
    let righe = sqlx::query_as(
        "with nodi as (select id, elemento from albero_nodo where albero = $1),
              ind as (select id from indicatore where nodo in (select id from nodi)),
              toccate as (
                select revisione from base.storia where risorsa = 'albero' and chiave = $1::text
                union select revisione from base.storia where risorsa = 'albero_nodo' and chiave in (select id::text from nodi)
                union select revisione from base.storia where risorsa = 'indicatore' and chiave in (select id::text from ind)
                union select revisione from base.storia
                       where risorsa = 'valore' and split_part(chiave, ':', 1) in (select id::text from ind)
                union select revisione from registro where elemento in (select elemento from nodi) and revisione is not null)
         select r.id as revisione, r.quando, r.chi_nome as autore, r.motivo, r.nota, r.nome, r.atto
           from revisione r where r.id in (select revisione from toccate) order by r.id desc limit 1000",
    )
    .bind(albero)
    .fetch_all(&mut *db)
    .await?;
    Ok(Json(righe))
}

// ---------------------------------------------------------------------------------------------------------------
// La ricostruzione
// ---------------------------------------------------------------------------------------------------------------

#[derive(sqlx::FromRow)]
struct RigaNodo {
    id: Uuid,
    padre: Option<Uuid>,
    elemento: Uuid,
    codice: String,
    ordine: i32,
    chiuso: bool,
    posizione: String,
    profondita: i32,
}

/// Il piano di un albero subito dopo la revisione `alla`. Con `consuntivi_di_oggi`, i consuntivi, le motivazioni e gli
/// stati dei valori sono quelli di adesso (la relazione); i target restano quelli di allora.
pub async fn piano_alla(db: &mut PgConnection, modello: &Modello, chi: &Chi, albero: Uuid, alla: i64, consuntivi_di_oggi: bool) -> Esito<PianoAllaRevisione> {
    let a = ordito_albero::albero_di_esercizio(&mut *db, albero).await?;
    let tipo = ordito_albero::tipo_di(&mut *db, &a.tipo).await?;
    // L'ultima riga di ogni nodo fino alla revisione; la posizione da padre e ordine di allora, come la ricalcola
    // l'albero.
    let righe: Vec<RigaNodo> = sqlx::query_as(
        "with recursive s as (
            select distinct on (chiave) chiave, azione, dati from base.storia
             where risorsa = 'albero_nodo' and revisione <= $2 and dati->>'albero' = $1::text
             order by chiave, revisione desc, id desc),
          v as (
            select chiave::uuid as id, (dati->>'padre')::uuid as padre, (dati->>'elemento')::uuid as elemento,
                   dati->>'codice' as codice, (dati->>'ordine')::int as ordine, coalesce((dati->>'chiuso')::bool, false) as chiuso
              from s where azione <> 'eliminato'),
          t (id, posizione, profondita) as (
            select id, lpad(ordine::text, greatest(3, length(ordine::text)), '0'), 0 from v where padre is null
            union all
            select v.id, t.posizione || '.' || lpad(v.ordine::text, greatest(3, length(v.ordine::text)), '0'), t.profondita + 1
              from v join t on v.padre = t.id)
         select v.id, v.padre, v.elemento, v.codice, v.ordine, v.chiuso, t.posizione, t.profondita
           from v join t using (id) order by t.posizione",
    )
    .bind(albero)
    .bind(alla)
    .fetch_all(&mut *db)
    .await?;

    // Gli elementi com'erano: l'ultima riga del registro fino alla revisione.
    let elementi: Vec<Uuid> = righe.iter().map(|r| r.elemento).collect();
    let registro: Vec<(Uuid, String, Value)> = sqlx::query_as(
        "select distinct on (elemento) elemento, collezione, dati from registro
          where elemento = any($1) and revisione <= $2 and dati is not null
          order by elemento, revisione desc, id desc",
    )
    .bind(&elementi)
    .bind(alla)
    .fetch_all(&mut *db)
    .await?;
    let registro: HashMap<Uuid, (String, Value)> = registro.into_iter().map(|(e, c, d)| (e, (c, d))).collect();
    let pesi: HashMap<String, f64> = sqlx::query_as::<_, (String, Option<f64>)>(
        "select distinct on (chiave) chiave, (dati->>'peso')::float8 from base.storia
          where risorsa = 'peso_nodo' and revisione <= $2 and chiave = any($1) and azione <> 'eliminato'
          order by chiave, revisione desc, id desc",
    )
    .bind(righe.iter().map(|r| r.id.to_string()).collect::<Vec<_>>())
    .bind(alla)
    .fetch_all(&mut *db)
    .await?
    .into_iter()
    .filter_map(|(k, p)| p.map(|p| (k, p)))
    .collect();
    let attuali: HashMap<Uuid, String> =
        sqlx::query_as::<_, (Uuid, String)>("select id, collezione from elemento where id = any($1)").bind(&elementi).fetch_all(&mut *db).await?.into_iter().collect();

    let nodi: Vec<NodoAllaRevisione> = righe
        .into_iter()
        .map(|r| {
            let (collezione, dati) = match registro.get(&r.elemento) {
                Some((c, d)) => (c.clone(), Some(ordito_dati::storia::mappa(d))),
                None => (attuali.get(&r.elemento).cloned().unwrap_or_default(), None),
            };
            let leggibile = modello.collezione(&collezione).is_ok_and(|c| chi.ruolo.puo(Azione::Leggere, &c.nome));
            let dati = dati.filter(|_| leggibile);
            let campo = tipo.gradino(&collezione).map_or("titolo", |t| t.titolo.as_str());
            let titolo = dati.as_ref().and_then(|d| d.get(campo)).and_then(|v| match v {
                Value::String(s) => Some(s.clone()),
                Value::Null => None,
                altro => Some(altro.to_string()),
            });
            NodoAllaRevisione {
                id: r.id,
                padre: r.padre,
                elemento: r.elemento,
                collezione,
                titolo,
                codice: r.codice,
                posizione: r.posizione,
                profondita: r.profondita,
                ordine: r.ordine,
                chiuso: r.chiuso,
                peso: pesi.get(&r.id.to_string()).copied().unwrap_or(1.0),
                dati,
            }
        })
        .collect();

    // Gli indicatori dei nodi di allora, nell'ordine dei nodi.
    let ids_nodi: Vec<Uuid> = nodi.iter().map(|n| n.id).collect();
    let righe: Vec<RigaIndicatore> = sqlx::query_as(
        "with s as (
            select distinct on (chiave) chiave, azione, dati from base.storia
             where risorsa = 'indicatore' and revisione <= $2 and (dati->>'nodo')::uuid = any($1)
             order by chiave, revisione desc, id desc)
         select s.chiave::uuid as id, (s.dati->>'nodo')::uuid as nodo, s.dati->>'codice' as codice, s.dati->>'nome' as nome,
                coalesce(s.dati->>'unita', '') as unita, s.dati->>'andamento' as andamento, s.dati->>'periodicita' as periodicita,
                coalesce((s.dati->>'decimali')::int2, 0::int2) as decimali, (s.dati->>'base')::float8 as base,
                coalesce((s.dati->>'tolleranza')::float8, 0) as tolleranza, coalesce((s.dati->>'peso')::float8, 1) as peso,
                coalesce(i.ordine, 0) as ordine,
                coalesce((s.dati->>'chiuso')::bool, false) as chiuso
           from s left join indicatore i on i.id = s.chiave::uuid
          where s.azione <> 'eliminato'",
    )
    .bind(&ids_nodi)
    .bind(alla)
    .fetch_all(&mut *db)
    .await?;
    let ordine_nodo: HashMap<Uuid, usize> = ids_nodi.iter().enumerate().map(|(i, n)| (*n, i)).collect();
    let mut righe = righe;
    righe.sort_by_key(|r| (ordine_nodo.get(&r.nodo).copied().unwrap_or(usize::MAX), r.ordine));

    // I valori: un periodo senza righe di storia era vuoto, in lavorazione.
    let ids: Vec<String> = righe.iter().map(|r| r.id.to_string()).collect();
    let scritti: Vec<(String, Value)> = sqlx::query_as(
        "select distinct on (chiave) chiave, dati from base.storia
          where risorsa = 'valore' and revisione <= $2 and split_part(chiave, ':', 1) = any($1) and azione <> 'eliminato'
          order by chiave, revisione desc, id desc",
    )
    .bind(&ids)
    .bind(alla)
    .fetch_all(&mut *db)
    .await?;
    let scritti: HashMap<String, Value> = scritti.into_iter().collect();
    // Per la relazione: consuntivo, motivazione, stato e motivo di adesso.
    type DiOggi = (Uuid, i16, Option<f64>, Option<String>, String, Option<String>);
    let oggi: HashMap<(Uuid, i16), DiOggi> = if consuntivi_di_oggi {
        let ids: Vec<Uuid> = righe.iter().map(|r| r.id).collect();
        sqlx::query_as::<_, DiOggi>("select indicatore, periodo, consuntivo::float8, motivazione, stato, motivo from valore where indicatore = any($1)")
            .bind(&ids)
            .fetch_all(&mut *db)
            .await?
            .into_iter()
            .map(|r| ((r.0, r.1), r))
            .collect()
    } else {
        HashMap::new()
    };
    let numero = |v: &Value, k: &str| v.get(k).and_then(Value::as_f64);
    let testo = |v: &Value, k: &str| v.get(k).and_then(Value::as_str).map(str::to_owned);
    let mut valori: Vec<RigaValore> = Vec::new();
    for r in &righe {
        for periodo in 1..=Periodicita::da(&r.periodicita).periodi() {
            let v = scritti.get(&format!("{}:{periodo}", r.id));
            valori.push(match v {
                Some(v) => (
                    r.id,
                    periodo,
                    numero(v, "target"),
                    numero(v, "consuntivo"),
                    testo(v, "motivazione"),
                    testo(v, "stato").unwrap_or_else(|| "in_lavorazione".into()),
                    testo(v, "motivo"),
                ),
                None => (r.id, periodo, None, None, None, "in_lavorazione".into(), None),
            });
            if let (Some(v), Some((_, _, consuntivo, motivazione, stato, motivo))) = (valori.last_mut(), oggi.get(&(r.id, periodo))) {
                (v.3, v.4, v.5, v.6) = (*consuntivo, motivazione.clone(), stato.clone(), motivo.clone());
            }
        }
    }
    let indicatori = componi(&mut *db, righe, valori).await?;
    Ok(PianoAllaRevisione { albero, revisione: alla, nodi, indicatori })
}

// ---------------------------------------------------------------------------------------------------------------
// Il confronto
// ---------------------------------------------------------------------------------------------------------------

fn campo(nome: &str, prima: Value, dopo: Value) -> Option<CampoDelPiano> {
    (prima != dopo).then(|| CampoDelPiano { campo: nome.to_owned(), periodo: None, prima, dopo })
}

fn cambio(campi: &[CampoDelPiano]) -> CambioNelPiano {
    if campi.iter().any(|c| c.campo == "chiuso" && c.dopo == Value::Bool(true)) { CambioNelPiano::Chiuso } else { CambioNelPiano::Cambiato }
}

/// Le differenze fra due piani dello stesso albero.
pub fn confronta(prima: &PianoAllaRevisione, dopo: &PianoAllaRevisione) -> ConfrontoDelPiano {
    let nodi_prima: HashMap<Uuid, &NodoAllaRevisione> = prima.nodi.iter().map(|n| (n.id, n)).collect();
    let posizioni_prima: HashMap<Uuid, &str> = prima.nodi.iter().map(|n| (n.id, n.posizione.as_str())).collect();
    let posizioni_dopo: HashMap<Uuid, &str> = dopo.nodi.iter().map(|n| (n.id, n.posizione.as_str())).collect();
    let mut nodi = Vec::new();
    for n in &dopo.nodi {
        let base = |cambio, campi| NodoNelConfronto { nodo: n.id, codice: n.codice.clone(), posizione: n.posizione.clone(), titolo: n.titolo.clone(), cambio, campi };
        let Some(p) = nodi_prima.get(&n.id) else {
            nodi.push(base(CambioNelPiano::Nato, Vec::new()));
            continue;
        };
        let padre = |id: Option<Uuid>, posizioni: &HashMap<Uuid, &str>| id.and_then(|id| posizioni.get(&id).map(|s| Value::String((*s).to_owned()))).unwrap_or(Value::Null);
        let mut campi: Vec<CampoDelPiano> = [
            campo("posizione", Value::String(p.posizione.clone()), Value::String(n.posizione.clone())),
            campo("padre", padre(p.padre, &posizioni_prima), padre(n.padre, &posizioni_dopo)),
            campo("chiuso", Value::Bool(p.chiuso), Value::Bool(n.chiuso)),
            campo("peso", j(&p.peso), j(&n.peso)),
        ]
        .into_iter()
        .flatten()
        .collect();
        if let (Some(dp), Some(dd)) = (&p.dati, &n.dati) {
            let chiavi: BTreeSet<&String> = dp.keys().chain(dd.keys()).collect();
            for k in chiavi {
                campi.extend(campo(k, dp.get(k).cloned().unwrap_or(Value::Null), dd.get(k).cloned().unwrap_or(Value::Null)));
            }
        }
        if !campi.is_empty() {
            let c = cambio(&campi);
            nodi.push(base(c, campi));
        }
    }

    let ind_prima: HashMap<Uuid, &IndicatoreDelPiano> = prima.indicatori.iter().map(|i| (i.id, i)).collect();
    let mut indicatori = Vec::new();
    for i in &dopo.indicatori {
        let base = |cambio, campi| IndicatoreNelConfronto { indicatore: i.id, nodo: i.nodo, codice: i.codice.clone(), nome: i.nome.clone(), cambio, campi };
        let Some(p) = ind_prima.get(&i.id) else {
            indicatori.push(base(CambioNelPiano::Nato, Vec::new()));
            continue;
        };
        let mut campi: Vec<CampoDelPiano> = [
            campo("codice", j(&p.codice), j(&i.codice)),
            campo("nome", j(&p.nome), j(&i.nome)),
            campo("unita", j(&p.unita), j(&i.unita)),
            campo("andamento", j(&p.andamento), j(&i.andamento)),
            campo("periodicita", j(&p.periodicita), j(&i.periodicita)),
            campo("decimali", j(&p.decimali), j(&i.decimali)),
            campo("base", j(&p.base), j(&i.base)),
            campo("tolleranza", j(&p.tolleranza), j(&i.tolleranza)),
            campo("peso", j(&p.peso), j(&i.peso)),
            campo("chiuso", j(&p.chiuso), j(&i.chiuso)),
        ]
        .into_iter()
        .flatten()
        .collect();
        let target_prima: HashMap<i16, Option<f64>> = p.valori.iter().map(|v| (v.periodo, v.target)).collect();
        for v in &i.valori {
            let tp = target_prima.get(&v.periodo).copied().flatten();
            if tp != v.target {
                campi.push(CampoDelPiano { campo: "target".into(), periodo: Some(v.periodo), prima: j(&tp), dopo: j(&v.target) });
            }
        }
        if !campi.is_empty() {
            let c = cambio(&campi);
            indicatori.push(base(c, campi));
        }
    }
    ConfrontoDelPiano { da: prima.revisione, a: dopo.revisione, nodi, indicatori }
}

/// Un valore qualunque del contratto come JSON, per confrontarlo.
fn j<T: Serialize>(v: &T) -> Value {
    serde_json::to_value(v).unwrap_or(Value::Null)
}

#[cfg(test)]
mod prove {
    use super::*;
    use crate::{Andamento, StatoDelValore, ValoreDelPeriodo};

    fn nodo(id: u128, posizione: &str, titolo: &str, chiuso: bool) -> NodoAllaRevisione {
        NodoAllaRevisione {
            id: Uuid::from_u128(id),
            padre: None,
            elemento: Uuid::from_u128(id + 100),
            collezione: "strategici".into(),
            titolo: Some(titolo.into()),
            codice: format!("N{id}"),
            posizione: posizione.into(),
            profondita: 0,
            ordine: 1,
            chiuso,
            peso: 1.0,
            dati: Some(Map::from_iter([("titolo".to_owned(), Value::String(titolo.into()))])),
        }
    }

    fn indicatore(id: u128, target: Option<f64>) -> IndicatoreDelPiano {
        IndicatoreDelPiano {
            id: Uuid::from_u128(id),
            nodo: Uuid::from_u128(1),
            codice: "I1".into(),
            nome: "Tempi".into(),
            unita: "giorni".into(),
            andamento: Andamento::Decrescente,
            periodicita: Periodicita::Annuale,
            decimali: 0,
            base: None,
            tolleranza: 0.0,
            peso: 1.0,
            ordine: 1,
            chiuso: false,
            validazione: false,
            valori: vec![ValoreDelPeriodo {
                periodo: 1,
                etichetta: "Anno".into(),
                target,
                consuntivo: Some(3.0),
                scostamento: None,
                fuori_target: false,
                motivazione: None,
                stato: StatoDelValore::InLavorazione,
                motivo: None,
            }],
        }
    }

    #[test]
    fn il_confronto_dice_nati_chiusi_e_cambiati() {
        let prima = PianoAllaRevisione { albero: Uuid::nil(), revisione: 1, nodi: vec![nodo(1, "001", "Uno", false), nodo(2, "002", "Due", false)], indicatori: vec![indicatore(10, Some(5.0))] };
        let mut dopo = PianoAllaRevisione {
            albero: Uuid::nil(),
            revisione: 2,
            nodi: vec![nodo(1, "001", "Uno bis", false), nodo(2, "002", "Due", true), nodo(3, "003", "Tre", false)],
            indicatori: vec![indicatore(10, Some(4.0)), indicatore(11, None)],
        };
        // Il consuntivo non fa parte del piano.
        dopo.indicatori[0].valori[0].consuntivo = Some(9.0);
        let c = confronta(&prima, &dopo);
        let cambi: Vec<(String, CambioNelPiano, Vec<String>)> =
            c.nodi.iter().map(|n| (n.codice.clone(), n.cambio, n.campi.iter().map(|c| c.campo.clone()).collect())).collect();
        assert_eq!(
            cambi,
            vec![
                ("N1".into(), CambioNelPiano::Cambiato, vec!["titolo".into()]),
                ("N2".into(), CambioNelPiano::Chiuso, vec!["chiuso".into()]),
                ("N3".into(), CambioNelPiano::Nato, vec![]),
            ]
        );
        assert_eq!(c.indicatori.len(), 2);
        let t = &c.indicatori[0].campi;
        assert_eq!((t.len(), t[0].campo.as_str(), t[0].periodo, t[0].prima.as_f64(), t[0].dopo.as_f64()), (1, "target", Some(1), Some(5.0), Some(4.0)));
        assert_eq!(c.indicatori[1].cambio, CambioNelPiano::Nato);
    }

    #[test]
    fn niente_di_cambiato_niente_nel_confronto() {
        let p = || PianoAllaRevisione { albero: Uuid::nil(), revisione: 1, nodi: vec![nodo(1, "001", "Uno", false)], indicatori: vec![indicatore(10, Some(5.0))] };
        let c = confronta(&p(), &p());
        assert!(c.nodi.is_empty() && c.indicatori.is_empty());
    }
}

// ---------------------------------------------------------------------------------------------------------------
// La storia di un nodo
// ---------------------------------------------------------------------------------------------------------------

/// Una riga di storia di una risorsa del nodo, in ordine di revisione.
struct Riga {
    revisione: i64,
    parte: ParteDelNodo,
    /// La risorsa: il nodo, l'elemento, un indicatore, un valore (`<indicatore>:<periodo>`).
    chiave: String,
    azione: String,
    dati: Option<Map<String, Value>>,
}

/// La storia di un nodo: le revisioni che hanno toccato il nodo, il suo elemento, il peso, i suoi indicatori e i loro
/// valori, ciascuna coi cambi.
#[utoipa::path(get, path = "/api/piano/nodi/{nodo}/storia", tag = "piano", operation_id = "pianoStoriaDelNodo",
    params(("nodo" = Uuid, Path)),
    responses((status = 200, body = StoriaDelNodo), (status = 403, body = ordito_base::errore::ProblemDetail),
        (status = 404, body = ordito_base::errore::ProblemDetail)))]
async fn del_nodo(State(stato): State<Stato>, chi: Chi, Path(nodo): Path<Uuid>) -> Esito<Json<StoriaDelNodo>> {
    esigi_lettura(&chi)?;
    let modello = stato.modello().await?;
    let mut db = stato.db.acquire().await?;
    Ok(Json(storia_del_nodo(&mut db, &modello, &chi, nodo).await?))
}

pub async fn storia_del_nodo(db: &mut PgConnection, modello: &Modello, chi: &Chi, nodo: Uuid) -> Esito<StoriaDelNodo> {
    let (albero, elemento, codice, collezione): (Uuid, Uuid, String, String) = sqlx::query_as(
        "select n.albero, n.elemento, n.codice, e.collezione from albero_nodo n join elemento e on e.id = n.elemento where n.id = $1",
    )
    .bind(nodo)
    .fetch_optional(&mut *db)
    .await?
    .ok_or_else(|| Errore::NonTrovato("Il nodo non c'è".into()))?;
    let leggibile = modello.collezione(&collezione).is_ok_and(|c| chi.ruolo.puo(Azione::Leggere, &c.nome));

    // Le righe del nodo, del peso, degli indicatori e dei loro valori dalla storia delle risorse; quelle dell'elemento
    // dal registro del motore (lo stato di un passaggio di flusso sta nelle sue colonne).
    let mut righe: Vec<Riga> = sqlx::query_as::<_, (i64, String, String, String, Option<Value>)>(
        "with ind as (select distinct chiave from base.storia where risorsa = 'indicatore' and dati->>'nodo' = $1::text)
         select revisione, risorsa, chiave, azione, dati from base.storia
          where (risorsa in ('albero_nodo', 'peso_nodo') and chiave = $1::text)
             or (risorsa = 'indicatore' and chiave in (select chiave from ind))
             or (risorsa = 'valore' and split_part(chiave, ':', 1) in (select chiave from ind))
          order by revisione, id",
    )
    .bind(nodo)
    .fetch_all(&mut *db)
    .await?
    .into_iter()
    .map(|(revisione, risorsa, chiave, azione, dati)| Riga {
        revisione,
        parte: match risorsa.as_str() {
            "albero_nodo" => ParteDelNodo::Nodo,
            "peso_nodo" => ParteDelNodo::Peso,
            "indicatore" => ParteDelNodo::Indicatore,
            _ => ParteDelNodo::Valore,
        },
        chiave,
        azione,
        dati: dati.as_ref().map(ordito_dati::storia::mappa),
    })
    .collect();
    if leggibile {
        let registro: Vec<(i64, String, Option<Value>, Option<String>)> = sqlx::query_as(
            "select revisione, azione, dati, stato_dopo from registro where elemento = $1 and revisione is not null order by revisione, id",
        )
        .bind(elemento)
        .fetch_all(&mut *db)
        .await?;
        for (revisione, azione, dati, stato_dopo) in registro {
            // Un passaggio di flusso senza dati: lo stato si aggiunge a quelli di prima.
            let mut dati = dati.as_ref().map(ordito_dati::storia::mappa);
            if dati.is_none() {
                let prima = righe.iter().rev().find(|r| r.parte == ParteDelNodo::Elemento).and_then(|r| r.dati.clone());
                dati = prima;
            }
            if let (Some(d), Some(s)) = (dati.as_mut(), stato_dopo) {
                d.insert(STATO.into(), Value::String(s));
            }
            righe.push(Riga { revisione, parte: ParteDelNodo::Elemento, chiave: elemento.to_string(), azione, dati });
        }
        righe.sort_by_key(|r| r.revisione);
    }

    // I nomi degli indicatori (l'ultimo che hanno avuto) e i codici dei nodi, per dire i padri.
    let mut indicatori: HashMap<String, (Option<String>, Option<String>)> = HashMap::new();
    for r in righe.iter().filter(|r| r.parte == ParteDelNodo::Indicatore) {
        if let Some(d) = &r.dati {
            indicatori.insert(r.chiave.clone(), (testo(d, "codice"), testo(d, "nome")));
        }
    }
    let codici: HashMap<String, String> = sqlx::query_as::<_, (Uuid, String)>("select id, codice from albero_nodo where albero = $1")
        .bind(albero)
        .fetch_all(&mut *db)
        .await?
        .into_iter()
        .map(|(id, c)| (id.to_string(), c))
        .collect();
    let tipo = ordito_albero::albero_di_esercizio(&mut *db, albero).await?.tipo;
    let campo_titolo = ordito_albero::tipo_di(&mut *db, &tipo)
        .await?
        .gradino(&collezione)
        .map_or_else(|| "titolo".to_owned(), |t| t.titolo.clone());

    let mut cambi: Vec<(i64, CambioDelNodo)> = Vec::new();
    let mut ultime: HashMap<(ParteDelNodo, String), Map<String, Value>> = HashMap::new();
    for r in righe {
        let (indicatore, periodo) = match r.parte {
            ParteDelNodo::Indicatore => (Some(r.chiave.clone()), None),
            ParteDelNodo::Valore => {
                let (i, p) = r.chiave.split_once(':').unwrap_or((&r.chiave, ""));
                (Some(i.to_owned()), p.parse::<i16>().ok())
            }
            _ => (None, None),
        };
        let (codice, nome) = indicatore.as_ref().and_then(|i| indicatori.get(i).cloned()).unwrap_or_default();
        let cambio = |campo: &str, prima: Value, dopo: Value| CambioDelNodo {
            parte: r.parte,
            indicatore: indicatore.as_deref().and_then(|i| Uuid::parse_str(i).ok()),
            codice: codice.clone(),
            nome: nome.clone(),
            campo: campo.to_owned(),
            periodo,
            prima,
            dopo,
        };
        let chiave = (r.parte, r.chiave.clone());
        let prima = ultime.get(&chiave).cloned();
        let Some(dopo) = r.dati.clone() else {
            if r.azione == "eliminato" {
                cambi.push((r.revisione, cambio("eliminato", Value::Null, Value::Bool(true))));
            }
            ultime.remove(&chiave);
            continue;
        };
        ultime.insert(chiave, dopo.clone());
        // Il valore e il peso partono da quelli di partenza; il resto, alla prima riga, nasce.
        let partenza = match r.parte {
            ParteDelNodo::Valore => Some(Map::from_iter([("stato".to_owned(), Value::String("in_lavorazione".into()))])),
            ParteDelNodo::Peso => Some(Map::from_iter([("peso".to_owned(), serde_json::json!(1.0))])),
            _ => None,
        };
        let Some(prima) = prima.or(partenza) else {
            let chi_e = match r.parte {
                ParteDelNodo::Nodo => dopo.get("codice").cloned(),
                ParteDelNodo::Elemento => dopo.get(&campo_titolo).cloned(),
                _ => dopo.get("nome").cloned(),
            };
            cambi.push((r.revisione, cambio(NATO, Value::Null, chi_e.unwrap_or(Value::Null))));
            continue;
        };
        let salta: &[&str] = match r.parte {
            ParteDelNodo::Nodo => &["albero", "elemento"],
            ParteDelNodo::Indicatore => &["nodo", "ordine"],
            _ => &[],
        };
        let chiavi: BTreeSet<&String> = prima.keys().chain(dopo.keys()).filter(|k| !salta.contains(&k.as_str())).collect();
        for k in chiavi {
            let (mut p, mut d) = (prima.get(k).cloned().unwrap_or(Value::Null), dopo.get(k).cloned().unwrap_or(Value::Null));
            if numeri_uguali(&p, &d) || p == d {
                continue;
            }
            // Il padre si dice col codice del nodo, che non cambia.
            if r.parte == ParteDelNodo::Nodo && k == "padre" {
                let codice = |v: &Value| v.as_str().and_then(|id| codici.get(id)).map_or(Value::Null, |c| Value::String(c.clone()));
                (p, d) = (codice(&p), codice(&d));
            }
            cambi.push((r.revisione, cambio(k, p, d)));
        }
    }

    // Le revisioni, dalla più recente, coi loro cambi nell'ordine in cui sono avvenuti.
    let ids: Vec<i64> = cambi.iter().map(|(r, _)| *r).collect::<BTreeSet<_>>().into_iter().collect();
    let teste: Vec<RevisioneDelPiano> =
        sqlx::query_as("select id as revisione, quando, chi_nome as autore, motivo, nota, nome, atto from revisione where id = any($1) order by id desc")
            .bind(&ids)
            .fetch_all(&mut *db)
            .await?;
    let mut per_revisione: HashMap<i64, Vec<CambioDelNodo>> = HashMap::new();
    for (r, c) in cambi {
        per_revisione.entry(r).or_default().push(c);
    }
    let revisioni = teste
        .into_iter()
        .map(|t| RevisioneDelNodo {
            cambi: per_revisione.remove(&t.revisione).unwrap_or_default(),
            revisione: t.revisione,
            quando: t.quando,
            autore: t.autore,
            motivo: t.motivo,
            nota: t.nota,
            nome: t.nome,
            atto: t.atto,
        })
        .collect();
    Ok(StoriaDelNodo { nodo, albero, codice, collezione, revisioni })
}

/// Il campo che nella storia di un nodo dice che una parte è nata.
const NATO: &str = "nato";
/// Il campo dello stato dell'elemento, dai passaggi di flusso.
const STATO: &str = "_stato";

fn testo(d: &Map<String, Value>, k: &str) -> Option<String> {
    d.get(k).and_then(Value::as_str).map(str::to_owned)
}

/// `20` e `20.0` sono lo stesso numero (un `numeric` riletto può cambiare forma).
fn numeri_uguali(a: &Value, b: &Value) -> bool {
    matches!((a.as_f64(), b.as_f64()), (Some(x), Some(y)) if x == y)
}
