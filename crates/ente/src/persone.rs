//! Le persone, i loro incarichi e i profili per esercizio (R1c). I dati sono elementi del modulo `ente`; qui le regole
//! che il modello non sa dire da solo, nelle `Regole` del prodotto ([`Persone`]):
//!
//! - **un incarico** è di una persona, di un tipo, su una struttura, in un esercizio, dal… al… (senza fine, fino in
//!   fondo). La struttura è l'elemento di un nodo aperto di un albero dello stesso esercizio (`ordito-albero`, le sue
//!   tabelle); le date stanno dentro l'esercizio;
//! - **i periodi non si sovrappongono**: una persona non ha due incarichi dello stesso tipo sulla stessa struttura in
//!   giorni comuni, e un tipo «unico» (il responsabile) ha una persona sola per struttura alla volta. 422, col chi e il
//!   quando. Le scritture su una stessa struttura vanno in fila (un lucchetto della transazione);
//! - **un profilo per esercizio**: una persona ha in un esercizio al più un profilo, con un ruolo che c'è;
//! - **il profilo conta**: chi non è amministratore scrive gli elementi di un esercizio solo se la sua persona (quella
//!   col suo utente) ha un profilo in quell'esercizio, e solo quello che il ruolo del profilo permette. Il ruolo
//!   dell'utente resta il primo filtro: il profilo restringe, non allarga. Senza profilo, 403. La lettura non passa di
//!   qui.

use chrono::NaiveDate;
use ordito_base::contesto::Futuro;
use ordito_base::errore::Errore;
use ordito_base::permessi::{Azione, Ruolo};
use ordito_base::{Chi, Esito};
use ordito_dati::flussi::Transizione;
use ordito_dati::modello::{Collezione, Modello};
use ordito_dati::regole::Regole;
use ordito_dati::tabelle::q;
use serde_json::{Map, Value};
use sqlx::PgConnection;
use uuid::Uuid;

/// Le regole delle persone, degli incarichi e dei profili.
pub struct Persone;

const INCARICHI: &str = "incarichi";
const PROFILI: &str = "profili";

fn uuid(dati: &Map<String, Value>, campo: &str) -> Option<Uuid> {
    dati.get(campo).and_then(Value::as_str).and_then(|s| Uuid::parse_str(s.trim()).ok())
}

fn data(dati: &Map<String, Value>, campo: &str) -> Option<NaiveDate> {
    dati.get(campo).and_then(Value::as_str).and_then(|s| NaiveDate::parse_from_str(s.get(..10).unwrap_or(s), "%Y-%m-%d").ok())
}

fn it(d: NaiveDate) -> String {
    d.format("%d/%m/%Y").to_string()
}

async fn schema(db: &mut PgConnection) -> Esito<Option<String>> {
    Ok(ordito_dati::tabelle::schema_del_prodotto(db).await?.map(|s| q(&s)))
}

/// I dati di un elemento dopo la scrittura: quelli di prima, con sopra quelli scritti.
async fn dopo(db: &mut PgConnection, s: &str, c: &Collezione, id: Option<Uuid>, dati: &Map<String, Value>, campi: &[&str]) -> Esito<Map<String, Value>> {
    let mut tutti = Map::new();
    if let Some(id) = id {
        let colonne: Vec<String> = campi.iter().map(|f| format!("'{f}', {}", q(f))).collect();
        let prima: Option<Value> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "select json_build_object({}) from {s}.{} where id = $1",
            colonne.join(", "),
            q(&c.nome)
        )))
        .bind(id)
        .fetch_optional(&mut *db)
        .await?;
        if let Some(Value::Object(p)) = prima {
            tutti = p;
        }
    }
    for f in campi {
        if let Some(v) = dati.get(*f) {
            tutti.insert((*f).to_owned(), v.clone());
        }
    }
    Ok(tutti)
}

impl Persone {
    async fn incarico(db: &mut PgConnection, s: &str, c: &Collezione, id: Option<Uuid>, dati: &Map<String, Value>) -> Esito<()> {
        let d = dopo(db, s, c, id, dati, &["persona", "tipo", "struttura", "esercizio", "dal", "al"]).await?;
        let (Some(persona), Some(tipo), Some(struttura), Some(esercizio), Some(dal)) =
            (uuid(&d, "persona"), uuid(&d, "tipo"), uuid(&d, "struttura"), uuid(&d, "esercizio"), data(&d, "dal"))
        else {
            // Quello che manca lo dicono i campi obbligatori; una struttura che non è un id, sotto.
            return match d.get("struttura") {
                Some(Value::String(x)) if Uuid::parse_str(x.trim()).is_err() => Err(Errore::regola("incarico.struttura", "La struttura non è un elemento")),
                _ => Ok(()),
            };
        };
        let al = data(&d, "al");
        // Le scritture sulla stessa struttura in fila: due incarichi non passano insieme lo stesso controllo.
        sqlx::query("select pg_advisory_xact_lock(hashtextextended('epm.incarichi:' || $1::text, 0))").bind(struttura).execute(&mut *db).await?;

        let periodo: Option<(Option<NaiveDate>, Option<NaiveDate>, Option<i64>)> =
            sqlx::query_as(sqlx::AssertSqlSafe(format!("select dal, al, anno from {s}.esercizi where id = $1"))).bind(esercizio).fetch_optional(&mut *db).await?;
        if let Some((inizio, fine, anno)) = periodo {
            let anno = anno.map(|a| a.to_string()).unwrap_or_default();
            if inizio.is_some_and(|i| dal < i) || fine.is_some_and(|f| dal > f || al.is_some_and(|a| a > f)) {
                return Err(Errore::regola("incarico.periodo", format!("L'incarico sta dentro l'esercizio {anno}")));
            }
        }
        let nel_albero: Option<(String,)> = sqlx::query_as(
            "select n.codice from albero_nodo n join albero a on a.id = n.albero where n.elemento = $1 and a.esercizio = $2 and n.chiuso_il is null",
        )
        .bind(struttura)
        .bind(esercizio)
        .fetch_optional(&mut *db)
        .await?;
        if nel_albero.is_none() {
            return Err(Errore::regola("incarico.struttura", "La struttura non è un nodo aperto di un albero dell'esercizio"));
        }

        let (nome_tipo, unico): (Option<String>, Option<bool>) = sqlx::query_as(sqlx::AssertSqlSafe(format!("select nome, unico from {s}.tipi_incarico where id = $1")))
            .bind(tipo)
            .fetch_optional(&mut *db)
            .await?
            .unwrap_or((None, None));
        let unico = unico.unwrap_or(false);
        type Altro = (Option<String>, Option<String>, Option<NaiveDate>, Option<NaiveDate>);
        let altro: Option<Altro> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "select p.cognome, p.nome, i.dal, i.al from {s}.incarichi i join elemento e on e.id = i.id left join {s}.persone p on p.id = i.persona
              where i.tipo = $1 and i.struttura = $2 and i.id is distinct from $3 and ($4 or i.persona = $5)
                and daterange(i.dal, i.al, '[]') && daterange($6, $7, '[]')
              order by i.dal limit 1"
        )))
        .bind(tipo)
        .bind(struttura.to_string())
        .bind(id)
        .bind(unico)
        .bind(persona)
        .bind(dal)
        .bind(al)
        .fetch_optional(&mut *db)
        .await?;
        if let Some((cognome, nome, da, a)) = altro {
            let chi = format!("{} {}", cognome.unwrap_or_default(), nome.unwrap_or_default());
            let quando = match (da, a) {
                (Some(d), Some(a)) => format!("dal {} al {}", it(d), it(a)),
                (Some(d), None) => format!("dal {}", it(d)),
                _ => String::new(),
            };
            let tipo = nome_tipo.unwrap_or_else(|| "L'incarico".into());
            return Err(Errore::regola("incarico.sovrapposto", format!("«{tipo}» di questa struttura è già di {} {quando}: i periodi non si sovrappongono", chi.trim())));
        }
        Ok(())
    }

    async fn profilo(db: &mut PgConnection, s: &str, c: &Collezione, id: Option<Uuid>, dati: &Map<String, Value>) -> Esito<()> {
        let d = dopo(db, s, c, id, dati, &["persona", "esercizio", "ruolo"]).await?;
        if let Some(ruolo) = d.get("ruolo").and_then(Value::as_str) {
            let c: Option<(String,)> = sqlx::query_as("select nome from base.ruolo where nome = $1").bind(ruolo.trim()).fetch_optional(&mut *db).await?;
            if c.is_none() {
                return Err(Errore::regola("profilo.ruolo", format!("Il ruolo «{ruolo}» non c'è")));
            }
        }
        if let (Some(persona), Some(esercizio)) = (uuid(&d, "persona"), uuid(&d, "esercizio")) {
            sqlx::query("select pg_advisory_xact_lock(hashtextextended('epm.profili:' || $1::text, 0))").bind(persona).execute(&mut *db).await?;
            let doppio: Option<(Uuid,)> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                "select id from {s}.profili where persona = $1 and esercizio = $2 and id is distinct from $3"
            )))
            .bind(persona)
            .bind(esercizio)
            .bind(id)
            .fetch_optional(&mut *db)
            .await?;
            if doppio.is_some() {
                return Err(Errore::regola("profilo.doppio", "La persona ha già un profilo in questo esercizio"));
            }
        }
        Ok(())
    }

    /// Come per un elemento, per una risorsa che non è una collezione (`_piano`): chi non è amministratore deve avere
    /// nell'esercizio un profilo il cui ruolo fa `azione` sulla risorsa.
    pub async fn esigi_su_risorsa(db: &mut PgConnection, chi: &Chi, esercizio: Uuid, risorsa: &str, etichetta: &str, azione: Azione) -> Esito<()> {
        if chi.ruolo.amministratore {
            return Ok(());
        }
        let Some(s) = schema(db).await? else { return Ok(()) };
        Self::esigi_profilo(db, &s, etichetta, chi, esercizio, |r| r.puo(azione, risorsa)).await
    }

    /// Chi scrive un elemento dell'esercizio deve avervi un profilo che lo permette.
    async fn esigi_profilo(db: &mut PgConnection, s: &str, etichetta: &str, chi: &Chi, esercizio: Uuid, permesso: impl Fn(&Ruolo) -> bool) -> Esito<()> {
        let riga: Option<(Option<i64>, Option<String>)> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "select x.anno, (select f.ruolo from {s}.profili f join {s}.persone p on p.id = f.persona
                              where p.utente = $2 and f.esercizio = x.id limit 1)
               from {s}.esercizi x where x.id = $1"
        )))
        .bind(esercizio)
        .bind(chi.id)
        .fetch_optional(&mut *db)
        .await?;
        let Some((anno, ruolo)) = riga else { return Ok(()) };
        let anno = anno.map(|a| a.to_string()).unwrap_or_default();
        let Some(ruolo) = ruolo else {
            return Err(Errore::Vietato(format!("Non hai un profilo nell'esercizio {anno}: «{etichetta}» non la scrivi")));
        };
        let r: Option<(String, String, bool, Value)> =
            sqlx::query_as("select nome, etichetta, amministratore, permessi from base.ruolo where nome = $1").bind(&ruolo).fetch_optional(&mut *db).await?;
        let r = r.and_then(|(nome, etichetta, amministratore, permessi)| {
            serde_json::from_value::<Ruolo>(serde_json::json!({ "nome": nome, "etichetta": etichetta, "amministratore": amministratore, "permessi": permessi })).ok()
        });
        match r {
            Some(r) if permesso(&r) => Ok(()),
            _ => Err(Errore::Vietato(format!("Col profilo dell'esercizio {anno} («{ruolo}») non puoi farlo su «{etichetta}»"))),
        }
    }
}

/// Le persone di chi agisce: quelle che hanno il suo utente. Le usano la valutazione e i rischi, dove chi è valutatore
/// o responsabile agisce per quello che è, oltre che per il suo ruolo.
pub async fn persone_dell_utente(db: &mut PgConnection, chi: &Chi) -> Esito<Vec<Uuid>> {
    let Some(s) = schema(&mut *db).await? else { return Ok(Vec::new()) };
    Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(format!("select id from {s}.persone where utente = $1"))).bind(chi.id).fetch_all(&mut *db).await?)
}

/// Cognome e nome delle persone, per id.
pub async fn nomi_delle_persone(db: &mut PgConnection, ids: &[Uuid]) -> Esito<std::collections::HashMap<Uuid, String>> {
    let Some(s) = schema(&mut *db).await? else { return Ok(Default::default()) };
    let righe: Vec<(Uuid, String)> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "select id, trim(coalesce(cognome, '') || ' ' || coalesce(nome, '')) from {s}.persone where id = any($1)"
    )))
    .bind(ids)
    .fetch_all(&mut *db)
    .await?;
    Ok(righe.into_iter().collect())
}

impl Regole for Persone {
    fn controlla<'a>(
        &'a self,
        db: &'a mut PgConnection,
        _: &'a Modello,
        c: &'a Collezione,
        chi: &'a Chi,
        transizione: Option<&'a Transizione>,
        id: Option<Uuid>,
        dati: &'a Map<String, Value>,
    ) -> Futuro<'a, Esito<()>> {
        Box::pin(async move {
            let Some(s) = schema(db).await? else { return Ok(()) };
            match c.nome.as_str() {
                INCARICHI => Self::incarico(db, &s, c, id, dati).await?,
                PROFILI => Self::profilo(db, &s, c, id, dati).await?,
                _ => {}
            }
            if chi.ruolo.amministratore || c.nome == PROFILI || c.campo("esercizio").is_none() {
                return Ok(());
            }
            for e in crate::toccati(db, c, id, dati).await? {
                Self::esigi_profilo(db, &s, &c.etichetta, chi, e, |r| match (transizione, id) {
                    (Some(t), _) => r.puo_transizione(&c.nome, &t.nome),
                    (None, None) => r.puo(Azione::Creare, &c.nome),
                    (None, Some(_)) => r.puo(Azione::Modificare, &c.nome),
                })
                .await?;
            }
            Ok(())
        })
    }

    fn controlla_eliminazione<'a>(
        &'a self,
        db: &'a mut PgConnection,
        _: &'a Modello,
        c: &'a Collezione,
        chi: &'a Chi,
        _: Uuid,
        dati: &'a Map<String, Value>,
    ) -> Futuro<'a, Esito<()>> {
        Box::pin(async move {
            if chi.ruolo.amministratore || c.nome == PROFILI {
                return Ok(());
            }
            let (Some(s), Some(e)) = (schema(db).await?, crate::esercizio_di(dati)) else { return Ok(()) };
            Self::esigi_profilo(db, &s, &c.etichetta, chi, e, |r| r.puo(Azione::Eliminare, &c.nome)).await
        })
    }
}
