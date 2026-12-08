//! Il pacchetto d'installazione (R4, `PIANO.md` §5): una cartella, indicata con `EPM_PACCHETTO`, con
//!
//! - `moduli/`: i moduli del motore dei dati (modello, ruoli, contenuti), allineati a ogni avvio come quelli di
//!   `ORDITO_MODULI`: le collezioni delle strutture e della programmazione, i ruoli, le classificazioni;
//! - `ruoli.json`: i ruoli dell'installazione (un modulo dà permessi solo sulle sue collezioni, un ruolo del pacchetto
//!   anche su quelle dell'ente, sulle classificazioni e sulle risorse `_alberi`, `_piano`); a ogni avvio si aggiungono
//!   quelli che mancano, quelli che ci sono restano come li ha lasciati l'amministratore;
//! - `alberi.json`: i tipi d'albero con la loro scala, allineati a ogni avvio (un tipo uguale non si riscrive);
//! - `valutazione.json`: i modelli delle schede di valutazione individuale, allineati a ogni avvio come gli alberi;
//! - `rischi.json`: la matrice dei rischi (scale, soglie, categorie), allineata a ogni avvio;
//! - `emissioni.json`: il catalogo delle fonti di emissione coi fattori per anno, allineato a ogni avvio;
//! - `standard.json`: il catalogo degli standard di rendicontazione coi loro requisiti, allineato a ogni avvio;
//! - `calendario.json`: le fasi tipo, per codice (quelle dell'ente con lo stesso codice si aggiornano);
//! - `installazione.json`: il nome, le lingue del modello e i dati dell'ente.
//!
//! Calendario e installazione valgono solo al primo avvio, quando l'ente non c'è ancora: dopo, l'ente, le lingue e le
//! fasi vivono nel database e si cambiano da lì. Tutto si scrive a nome del primo amministratore, in un `Lavoro`.

use std::path::Path;

use anyhow::Context;
use ordito_albero::TipoAlbero;
use ordito_dati::Stato;
use ordito_dati::elementi::{ModificaElemento, NuovoElemento};
use ordito_dati::storia::{Lavoro, Motivo};
use serde::Deserialize;
use serde_json::{Map, Value};
use uuid::Uuid;

/// Ciò che vale solo al primo avvio.
#[derive(Debug, Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Installazione {
    /// Il nome dell'installazione, per i log.
    pub nome: String,
    /// Le lingue dei dati, la principale per prima; senza, una lingua sola.
    #[serde(default)]
    pub lingue: Vec<String>,
    /// I campi dell'elemento `ente`.
    pub ente: Map<String, Value>,
}

/// Un pacchetto letto e controllato.
#[derive(Debug, Clone)]
pub struct Pacchetto {
    pub moduli: Vec<ordito_dati::moduli::Pacchetto>,
    pub ruoli: Vec<ordito_base::permessi::Ruolo>,
    pub alberi: Vec<TipoAlbero>,
    pub valutazione: Vec<ordito_valutazione::ModelloDiScheda>,
    pub rischi: Option<ordito_rischi::MatriceDeiRischi>,
    pub emissioni: Option<ordito_emissioni::CatalogoDelleEmissioni>,
    pub standard: Option<ordito_standard::CatalogoDegliStandard>,
    /// Le fasi tipo: i campi della collezione `fasi_tipo`, col codice.
    pub calendario: Vec<Map<String, Value>>,
    pub installazione: Installazione,
}

fn json<T: serde::de::DeserializeOwned>(cartella: &Path, nome: &str) -> anyhow::Result<Option<T>> {
    let percorso = cartella.join(nome);
    if !percorso.exists() {
        return Ok(None);
    }
    let testo = std::fs::read_to_string(&percorso).with_context(|| format!("non leggo {}", percorso.display()))?;
    Ok(Some(serde_json::from_str(&testo).with_context(|| format!("{} non è valido", percorso.display()))?))
}

/// Legge un pacchetto dalla sua cartella.
pub fn leggi(cartella: &Path) -> anyhow::Result<Pacchetto> {
    let installazione: Installazione = json(cartella, "installazione.json")?.with_context(|| format!("{}: manca installazione.json", cartella.display()))?;
    let calendario: Vec<Map<String, Value>> = json(cartella, "calendario.json")?.unwrap_or_default();
    if let Some(f) = calendario.iter().find(|f| f.get("codice").and_then(Value::as_str).is_none_or(str::is_empty)) {
        anyhow::bail!("calendario.json: una fase tipo senza codice: {}", Value::Object(f.clone()));
    }
    let moduli_dir = cartella.join("moduli");
    let moduli = if moduli_dir.exists() { ordito_dati::moduli::leggi_moduli(&moduli_dir)? } else { Vec::new() };
    Ok(Pacchetto { moduli, ruoli: json(cartella, "ruoli.json")?.unwrap_or_default(), alberi: json(cartella, "alberi.json")?.unwrap_or_default(),
        valutazione: json(cartella, "valutazione.json")?.unwrap_or_default(),
        rischi: json(cartella, "rischi.json")?,
        emissioni: json(cartella, "emissioni.json")?,
        standard: json(cartella, "standard.json")?,
        calendario,
        installazione,
    })
}

/// Il pacchetto di `EPM_PACCHETTO`, se c'è.
pub fn dall_ambiente() -> anyhow::Result<Option<Pacchetto>> {
    match std::env::var("EPM_PACCHETTO").ok().filter(|s| !s.trim().is_empty()) {
        Some(c) => leggi(Path::new(&c)).map(Some),
        None => Ok(None),
    }
}

fn errore(e: ordito_base::errore::Errore) -> anyhow::Error {
    anyhow::anyhow!("{e:?}")
}

/// Allinea il pacchetto: i moduli e gli alberi sempre, il calendario e l'installazione al primo avvio.
pub async fn allinea(stato: &Stato, p: &Pacchetto) -> anyhow::Result<()> {
    let primo: bool = sqlx::query_scalar("select count(*) = 0 from elemento where collezione = 'ente'").fetch_one(&stato.db).await?;
    let admin: Uuid = sqlx::query_scalar("select u.id from base.utente u join base.ruolo r on r.nome = u.ruolo where r.amministratore order by u.creato_il limit 1")
        .fetch_optional(&stato.db)
        .await?
        .context("per il pacchetto serve un amministratore")?;
    let chi = ordito_base::contesto::leggi_chi(&stato.db, admin).await.map_err(errore)?;
    let i = &p.installazione;
    // Le lingue prima dei moduli: un modulo tiene le traduzioni delle sue etichette solo nelle lingue del modello. Quelli
    // già installati (l'ente, allineato prima del pacchetto) le prendono adesso, dai loro pacchetti.
    if primo && !i.lingue.is_empty() {
        let modello = stato.modello().await.map_err(errore)?;
        let mut traduzioni = modello.traduzioni.clone();
        for (m, ..) in ordito_dati::moduli::caricati(&stato.db).await.map_err(errore)? {
            for (l, t) in m.modello.traduzioni {
                if i.lingue.iter().skip(1).any(|x| *x == l) {
                    traduzioni.entry(l).or_default().extend(t);
                }
            }
        }
        let mut lavoro = Lavoro::apri(stato, &chi, Motivo::Modello, None).await.map_err(errore)?;
        let l = ordito_dati::traduzioni::LingueDelModello { lingue: i.lingue.clone(), traduzioni };
        ordito_dati::traduzioni::scrivi_lingue_del_modello(&mut lavoro, &l).await.map_err(errore)?;
        lavoro.chiudi().await.map_err(errore)?;
        stato.modello_cambiato();
    }
    ordito_dati::moduli::allinea(stato, p.moduli.clone()).await?;
    for r in &p.ruoli {
        sqlx::query(
            "insert into base.ruolo (nome, etichetta, permessi) values ($1, $2, $3) on conflict (nome) do nothing",
        )
        .bind(&r.nome)
        .bind(&r.etichetta)
        .bind(sqlx::types::Json(&r.permessi))
        .execute(&stato.db)
        .await?;
    }
    let modello = stato.modello().await.map_err(errore)?;
    let mut lavoro = Lavoro::apri(stato, &chi, Motivo::Modifica, None).await.map_err(errore)?;
    let mut cambiati = 0;
    for t in &p.alberi {
        if ordito_albero::scrivi_tipo_in(&mut lavoro, &modello, t).await.map_err(|e| anyhow::anyhow!("alberi.json, tipo {}: {e:?}", t.nome))? {
            cambiati += 1;
        }
    }
    let mut schede = 0;
    for m in &p.valutazione {
        if ordito_valutazione::scrivi_modello_in(&mut lavoro, m).await.map_err(|e| anyhow::anyhow!("valutazione.json, modello {}: {e:?}", m.nome))? {
            schede += 1;
        }
    }
    let mut matrice = 0;
    if let Some(m) = &p.rischi
        && ordito_rischi::scrivi_matrice_in(&mut lavoro, m).await.map_err(|e| anyhow::anyhow!("rischi.json: {e:?}"))?
    {
        matrice = 1;
    }
    if let Some(c) = &p.emissioni
        && ordito_emissioni::scrivi_catalogo_in(&mut lavoro, c).await.map_err(|e| anyhow::anyhow!("emissioni.json: {e:?}"))?
    {
        matrice += 1;
    }
    if let Some(c) = &p.standard
        && ordito_standard::scrivi_catalogo_in(&mut lavoro, c).await.map_err(|e| anyhow::anyhow!("standard.json: {e:?}"))?
    {
        matrice += 1;
    }
    if cambiati + schede + matrice > 0 {
        lavoro.chiudi().await.map_err(errore)?;
        tracing::info!(tipi = cambiati, schede, cataloghi = matrice, "pacchetto: alberi, modelli di scheda e cataloghi (rischi, emissioni, standard) allineati");
    }

    if !primo {
        return Ok(());
    }
    let mut lavoro = Lavoro::apri(stato, &chi, Motivo::Modifica, None).await.map_err(errore)?;
    let c = modello.collezione("ente").map_err(errore)?;
    let nuovo = NuovoElemento { stato: None, proprietario: None, dati: i.ente.clone(), righe: None };
    ordito_dati::elementi::crea_con_righe(&mut lavoro, stato, &modello, &chi, c, nuovo).await.map_err(|e| anyhow::anyhow!("installazione.json, ente: {e:?}"))?;
    let fasi = modello.collezione("fasi_tipo").map_err(errore)?;
    for f in &p.calendario {
        let codice = f.get("codice").and_then(Value::as_str).unwrap_or_default();
        // La fase tipo dell'ente con lo stesso codice, nella tabella della collezione (R-129) se c'è.
        let sql = match modello.tabella(fasi) {
            Some(t) => format!("select id from {t} where codice = $1"),
            None => "select id from elemento where collezione = 'fasi_tipo' and dati->>'codice' = $1".to_owned(),
        };
        let c_esistente: Option<Uuid> = sqlx::query_scalar(sqlx::AssertSqlSafe(sql)).bind(codice).fetch_optional(&mut **lavoro.tx()).await?;
        let esito = match c_esistente {
            Some(id) => {
                let m = ModificaElemento { stato: None, proprietario: None, dati: Some(f.clone()), righe: None };
                ordito_dati::elementi::modifica_con_righe(&mut lavoro, stato, &modello, &chi, id, m).await
            }
            None => {
                let n = NuovoElemento { stato: None, proprietario: None, dati: f.clone(), righe: None };
                ordito_dati::elementi::crea_con_righe(&mut lavoro, stato, &modello, &chi, fasi, n).await.map(|_| ())
            }
        };
        esito.map_err(|e| anyhow::anyhow!("calendario.json, fase {codice}: {e:?}"))?;
    }
    lavoro.chiudi().await.map_err(errore)?;
    tracing::info!(installazione = %i.nome, fasi = p.calendario.len(), "pacchetto: primo avvio");
    Ok(())
}
