//! L'ente, gli esercizi e il calendario a fasi di EPM (R1a); le persone, gli incarichi e i profili per esercizio (R1c,
//! [`Persone`], nel modulo `persone`).
//!
//! I dati sono elementi del motore dei dati, nel modulo `ente` compilato qui dentro (`modulo/`): l'ente, gli esercizi
//! con il loro flusso (in preparazione, aperto, chiuso), le fasi di ogni esercizio, le fasi tipo da cui «Prepara il
//! calendario» le scrive. Il binario lo allinea a ogni avvio.
//!
//! Il calendario sta nelle `Regole` del prodotto ([`Calendario`]), che il motore chiama in ogni scrittura e prima di
//! ogni eliminazione di un elemento:
//!
//! - un elemento appartiene a un esercizio col campo `esercizio` (un riferimento agli esercizi); senza, il calendario
//!   non lo guarda (un elemento in un albero è dell'esercizio dell'albero: lo controlla `ordito-albero`);
//! - in un esercizio chiuso non si scrive niente che gli appartenga;
//! - una fase apre le collezioni che elenca: una collezione che qualche fase dell'esercizio elenca si scrive solo
//!   mentre una di quelle fasi è aperta, cioè oggi sta fra il suo inizio e la sua fine e non è stata chiusa prima;
//!   una collezione che nessuna fase elenca si scrive sempre;
//! - fuori dalle fasi la scrittura è giusta ma non adesso: 409 (`Errore::Conflitto`), col perché.
//!
//! Una modifica che sposta un elemento da un esercizio a un altro deve poter scrivere in tutti e due.

use std::collections::BTreeSet;

use anyhow::Context;
use chrono::{Local, NaiveDate};
use ordito_base::contesto::Futuro;
use ordito_base::errore::Errore;
use ordito_base::{Chi, Esito};
use ordito_dati::flussi::Transizione;
use ordito_dati::modello::{Collezione, Modello};
use ordito_dati::moduli::{Pacchetto, pacchetto_da};
use ordito_dati::regole::Regole;
use serde_json::{Map, Value};
use sqlx::PgConnection;
use uuid::Uuid;

mod persone;
pub use persone::{Persone, nomi_delle_persone, persone_dell_utente};

#[derive(rust_embed::Embed)]
#[folder = "modulo"]
struct Modulo;

/// Il modulo `ente`, come sta nel binario.
pub fn pacchetto() -> anyhow::Result<Pacchetto> {
    pacchetto_da("ente", |file| Modulo::get(file).map(|f| String::from_utf8(f.data.into_owned())).transpose().context("non è UTF-8"))
}

/// Le collezioni del calendario stesso, e i profili, che dicono chi lavora nell'esercizio: non stanno sotto le fasi.
const DEL_CALENDARIO: [&str; 5] = ["ente", "esercizi", "fasi_esercizio", "fasi_tipo", "profili"];

/// Le regole del calendario a fasi. `oggi` è il giorno con cui si giudica (nelle prove, un altro).
pub struct Calendario {
    pub oggi: fn() -> NaiveDate,
}

impl Default for Calendario {
    fn default() -> Self {
        Calendario { oggi: || Local::now().date_naive() }
    }
}

/// Una fase di un esercizio, come la legge il calendario.
struct Fase {
    etichetta: String,
    dal: Option<NaiveDate>,
    al: Option<NaiveDate>,
    chiusa: bool,
    collezioni: BTreeSet<String>,
}

impl Fase {
    fn aperta(&self, oggi: NaiveDate) -> bool {
        !self.chiusa && self.dal.is_some_and(|d| d <= oggi) && self.al.is_some_and(|a| oggi <= a)
    }
}

fn it(d: Option<NaiveDate>) -> String {
    d.map(|d| d.format("%d/%m/%Y").to_string()).unwrap_or_else(|| "?".into())
}

/// L'esercizio a cui appartengono questi dati: il campo `esercizio`.
fn esercizio_di(dati: &Map<String, Value>) -> Option<Uuid> {
    dati.get("esercizio").and_then(Value::as_str).and_then(|s| Uuid::parse_str(s).ok())
}

/// La risorsa del calendario che apre le variazioni del piano: dentro una variazione approvata vale lei, al posto
/// delle collezioni, dei target e degli alberi che la variazione cambia.
pub const VARIAZIONI: &str = "_variazioni";
const ETICHETTA_VARIAZIONI: &str = "Variazioni del piano";

/// Segna la transazione come l'applicazione di una variazione: fino alla fine, il calendario guarda `_variazioni`.
pub async fn entra_in_variazione(db: &mut PgConnection, variazione: Uuid) -> Esito<()> {
    sqlx::query("select set_config('epm.variazione', $1, true)").bind(variazione.to_string()).execute(&mut *db).await?;
    Ok(())
}

/// La transazione applica una variazione?
pub async fn in_variazione(db: &mut PgConnection) -> Esito<bool> {
    let v: Option<String> = sqlx::query_scalar("select nullif(current_setting('epm.variazione', true), '')").fetch_one(&mut *db).await?;
    Ok(v.is_some())
}

impl Calendario {
    /// Si può scrivere adesso un elemento di `c` dell'esercizio `esercizio`? Le righe lette restano lette fino alla
    /// fine della transazione: chi intanto chiude la fase aspetta, e poi vede questa scrittura.
    async fn esigi(&self, db: &mut PgConnection, c: &Collezione, esercizio: Uuid) -> Esito<()> {
        self.esigi_risorsa(db, &c.nome, &c.etichetta, esercizio).await
    }

    /// Come per una collezione, per una risorsa che non è una collezione (i target e i consuntivi del piano, `_target`
    /// e `_consuntivi`): le fasi la aprono se la elencano col suo nome.
    pub async fn esigi_risorsa(&self, db: &mut PgConnection, nome: &str, etichetta: &str, esercizio: Uuid) -> Esito<()> {
        // Dentro una variazione del piano vale la fase che apre le variazioni, per tutto ciò che la variazione scrive.
        let (nome, etichetta) = if nome != VARIAZIONI && in_variazione(&mut *db).await? { (VARIAZIONI, ETICHETTA_VARIAZIONI) } else { (nome, etichetta) };
        // I dati stanno nelle tabelle delle collezioni (Ordito R-132); le righe si leggono e restano lette nel catalogo.
        let Some(schema) = ordito_dati::tabelle::schema_del_prodotto(&mut *db).await? else { return Ok(()) };
        let s = ordito_dati::tabelle::q(&schema);
        let riga: Option<(Option<String>, Option<i64>)> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "select e.stato, x.anno from elemento e join {s}.esercizi x on x.id = e.id where e.collezione = 'esercizi' and e.id = $1 for share of e"
        )))
        .bind(esercizio)
        .fetch_optional(&mut *db)
        .await?;
        let Some((stato, anno)) = riga else { return Ok(()) };
        let anno = anno.map(|a| a.to_string()).unwrap_or_default();
        if stato.as_deref() == Some("chiuso") {
            return Err(Errore::Conflitto(format!("L'esercizio {anno} è chiuso: «{}» non si scrive più", etichetta)));
        }
        type RigaFase = (Option<String>, Option<NaiveDate>, Option<NaiveDate>, Option<bool>, Option<String>);
        let righe: Vec<RigaFase> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "select f.etichetta, f.dal, f.al, f.chiusa, f.collezioni from elemento e join {s}.fasi_esercizio f on f.id = e.id
              where e.collezione = 'fasi_esercizio' and f.dell_esercizio = $1 for share of e"
        )))
        .bind(esercizio)
        .fetch_all(&mut *db)
        .await?;
        let fasi: Vec<Fase> = righe
            .into_iter()
            .map(|(etichetta, dal, al, chiusa, collezioni)| Fase {
                etichetta: etichetta.unwrap_or_default(),
                dal,
                al,
                chiusa: chiusa.unwrap_or(false),
                collezioni: collezioni.unwrap_or_default().split(',').map(|x| x.trim().to_owned()).filter(|x| !x.is_empty()).collect(),
            })
            .filter(|f| f.collezioni.contains(nome))
            .collect();
        let oggi = (self.oggi)();
        if fasi.is_empty() || fasi.iter().any(|f| f.aperta(oggi)) {
            return Ok(());
        }
        let quali: Vec<String> = fasi
            .iter()
            .map(|f| if f.chiusa { format!("«{}», chiusa", f.etichetta) } else { format!("«{}», dal {} al {}", f.etichetta, it(f.dal), it(f.al)) })
            .collect();
        Err(Errore::Conflitto(format!("«{}» dell'esercizio {anno} si scrive solo in una fase aperta: {}", etichetta, quali.join("; "))))
    }
}

/// Gli esercizi toccati da una scrittura: quello dei dati nuovi e, in una modifica, quello di prima.
pub(crate) async fn toccati(db: &mut PgConnection, c: &Collezione, id: Option<Uuid>, dati: &Map<String, Value>) -> Esito<Vec<Uuid>> {
    let mut esercizi: Vec<Uuid> = esercizio_di(dati).into_iter().collect();
    if let Some(id) = id
        && c.campo("esercizio").is_some()
        && let Some(schema) = ordito_dati::tabelle::schema_del_prodotto(&mut *db).await?
    {
        let prima: Option<Option<Uuid>> = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
            "select esercizio from {}.{} where id = $1",
            ordito_dati::tabelle::q(&schema),
            ordito_dati::tabelle::q(&c.nome)
        )))
        .bind(id)
        .fetch_optional(&mut *db)
        .await?;
        if let Some(e) = prima.flatten()
            && !esercizi.contains(&e)
        {
            esercizi.push(e);
        }
    }
    Ok(esercizi)
}

impl Regole for Calendario {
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
            if DEL_CALENDARIO.contains(&c.nome.as_str()) {
                return Ok(());
            }
            for e in toccati(db, c, id, dati).await? {
                self.esigi(db, c, e).await?;
            }
            Ok(())
        })
    }

    fn controlla_eliminazione<'a>(
        &'a self,
        db: &'a mut PgConnection,
        _: &'a Modello,
        c: &'a Collezione,
        _: &'a Chi,
        _: Uuid,
        dati: &'a Map<String, Value>,
    ) -> Futuro<'a, Esito<()>> {
        Box::pin(async move {
            match esercizio_di(dati) {
                Some(e) if !DEL_CALENDARIO.contains(&c.nome.as_str()) => self.esigi(db, c, e).await,
                _ => Ok(()),
            }
        })
    }
}

#[cfg(test)]
mod prove {
    use super::*;

    #[test]
    fn il_modulo_si_legge() {
        let p = pacchetto().unwrap();
        assert_eq!((p.nome.as_str(), p.contenuti.len()), ("ente", 7));
    }

    #[test]
    fn una_fase_e_aperta_fra_inizio_e_fine() {
        let g = |s: &str| NaiveDate::parse_from_str(s, "%Y-%m-%d").unwrap();
        let f = Fase { etichetta: "P".into(), dal: Some(g("2026-10-01")), al: Some(g("2027-01-31")), chiusa: false, collezioni: BTreeSet::new() };
        assert!(f.aperta(g("2026-10-01")) && f.aperta(g("2027-01-31")));
        assert!(!f.aperta(g("2026-09-30")) && !f.aperta(g("2027-02-01")));
        assert!(!Fase { chiusa: true, ..f }.aperta(g("2026-12-01")));
    }
}
