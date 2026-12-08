//! Ordito EPM: piano, indicatori e rendicontazione per enti pubblici e aziende (vedi `PIANO.md`). Sta sopra
//! `ordito-base` (accesso, utenti, ruoli, file, token, webhook) e il motore dei dati (`ordito-dati`), nello schema
//! `epm` del suo database. Ha il modulo dell'ente (ente, esercizi, calendario a fasi, `ordito-ente`), che allinea a
//! ogni avvio, e le sue regole: una fase chiusa ferma le scritture delle collezioni che apre. Gli alberi per esercizio
//! (organigramma, piano) stanno in `ordito-albero`; gli indicatori e i valori in `ordito-piano`, le schede della
//! valutazione individuale in `ordito-valutazione`, il registro dei rischi in `ordito-rischi`, l'inventario delle
//! emissioni in `ordito-emissioni`, il raccordo con gli standard di rendicontazione in `ordito-standard`, l'assistente
//! (spento senza `EPM_AI_URL` e `EPM_AI_MODELLO`) in `ordito-assistente`, con le loro tabelle e la loro API.
//!
//! - `ordito-epm` avvia il server: l'API su `/api`, l'interfaccia di programmazione su tutto il resto;
//! - `ordito-epm contratto` stampa il contratto OpenAPI;
//! - `ordito-epm modello <modello.json>`, `ordito-epm seme <contenuti.json>`, `ordito-epm modulo <cartella>`: i
//!   comandi del motore dei dati;
//! - `ordito-epm ruoli <ruoli.json>`, `ordito-epm utente <username> --ruolo <nome>` (password in `ORDITO_PASSWORD`),
//!   `ordito-epm salute`: i comandi comuni della base.
//!
//! Al primo avvio su un database vuoto il server prende modello, ruoli, contenuti e amministratore da
//! `ORDITO_MODELLO`, `ORDITO_RUOLI`, `ORDITO_CONTENUTI` e `ORDITO_ADMIN_PASSWORD`, come gli altri prodotti di Ordito.

use std::sync::Arc;

use ordito_base::contesto::Futuro;
use ordito_base::{Chi, Esito, avvio};
use ordito_dati::Stato;
use ordito_dati::flussi::Transizione;
use ordito_dati::modello::{Collezione, Modello};
use ordito_dati::progetto::{PrimoAvvio, leggi_modello};
use ordito_dati::regole::Regole;
use serde_json::{Map, Value};
use sqlx::PgConnection;
use sqlx::migrate::Migrator;
use uuid::Uuid;
use utoipa::OpenApi;
use utoipa_axum::router::OpenApiRouter;

pub mod pacchetto;
#[cfg(test)]
mod prove;

#[derive(OpenApi)]
#[openapi(info(title = "Ordito EPM", version = "0.1.0"))]
struct Contratto;

/// L'interfaccia compilata, dentro il binario.
#[derive(rust_embed::Embed)]
#[folder = "../../app/programmazione/dist"]
#[allow_missing = true]
struct Interfaccia;

fn rotte() -> OpenApiRouter<Stato> {
    OpenApiRouter::with_openapi(Contratto::openapi()).merge(ordito_base::rotte()).merge(ordito_dati::rotte()).merge(ordito_albero::rotte()).merge(ordito_piano::rotte()).merge(ordito_valutazione::rotte()).merge(ordito_rischi::rotte()).merge(ordito_emissioni::rotte()).merge(ordito_standard::rotte()).merge(ordito_assistente::rotte())
}

/// Il router completo: l'API e l'interfaccia.
pub fn app(stato: Stato) -> axum::Router {
    let (api, _) = rotte().split_for_parts();
    api.with_state(stato).fallback(ordito_base::interfaccia::servi::<Interfaccia>)
}

/// Lo stato con le regole di EPM: il calendario a fasi, le persone e i profili (`ordito-ente`), gli alberi
/// (`ordito-albero`), le schede di valutazione (`ordito-valutazione`), il registro dei rischi (`ordito-rischi`), le
/// emissioni (`ordito-emissioni`), gli standard di rendicontazione (`ordito-standard`).
pub fn con_le_regole(stato: Stato) -> Stato {
    stato.con_regole(Arc::new(Insieme(vec![Arc::new(ordito_ente::Calendario::default()), Arc::new(ordito_ente::Persone), Arc::new(ordito_albero::RegoleAlbero), Arc::new(ordito_valutazione::RegoleValutazione), Arc::new(ordito_rischi::RegoleRischi), Arc::new(ordito_emissioni::RegoleEmissioni), Arc::new(ordito_standard::RegoleStandard)])))
}

/// Più regole in fila: la prima che rifiuta ferma la scrittura. Lo stato ne tiene una sola; se servirà anche al CMS o
/// al CRM andrà in Ordito.
struct Insieme(Vec<Arc<dyn Regole>>);

impl Regole for Insieme {
    fn controlla<'a>(
        &'a self,
        db: &'a mut PgConnection,
        modello: &'a Modello,
        c: &'a Collezione,
        chi: &'a Chi,
        transizione: Option<&'a Transizione>,
        id: Option<Uuid>,
        dati: &'a Map<String, Value>,
    ) -> Futuro<'a, Esito<()>> {
        Box::pin(async move {
            for r in &self.0 {
                r.controlla(&mut *db, modello, c, chi, transizione, id, dati).await?;
            }
            Ok(())
        })
    }

    fn controlla_eliminazione<'a>(
        &'a self,
        db: &'a mut PgConnection,
        modello: &'a Modello,
        c: &'a Collezione,
        chi: &'a Chi,
        id: Uuid,
        dati: &'a Map<String, Value>,
    ) -> Futuro<'a, Esito<()>> {
        Box::pin(async move {
            for r in &self.0 {
                r.controlla_eliminazione(&mut *db, modello, c, chi, id, dati).await?;
            }
            Ok(())
        })
    }
}

/// Lo schema Postgres di EPM.
pub const SCHEMA: &str = "epm";

/// Le migrazioni di EPM dopo quelle della base: il motore dei dati, gli alberi (che citano i suoi elementi), il piano
/// (che sta sui nodi), la valutazione individuale (che cita i nodi del piano), i rischi (sui nodi degli alberi), le
/// emissioni (per esercizio, con le strutture sui nodi), gli standard (che citano gli indicatori), il registro
/// dell'assistente.
pub fn migrazioni() -> Vec<Migrator> {
    vec![ordito_dati::migrazioni(SCHEMA), ordito_albero::migrazioni(SCHEMA), ordito_piano::migrazioni(SCHEMA), ordito_valutazione::migrazioni(SCHEMA), ordito_rischi::migrazioni(SCHEMA), ordito_emissioni::migrazioni(SCHEMA), ordito_standard::migrazioni(SCHEMA), ordito_assistente::migrazioni(SCHEMA)]
}

/// Il contratto OpenAPI, come lo stampa `ordito-epm contratto`.
pub fn contratto() -> anyhow::Result<String> {
    let (_, contratto) = rotte().split_for_parts();
    Ok(contratto.to_pretty_json()?)
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(tracing_subscriber::EnvFilter::try_from_default_env().unwrap_or_else(|_| "info".into()))
        .init();
    let argomenti: Vec<String> = std::env::args().skip(1).collect();
    let migrazioni = migrazioni();
    if let Some(esito) = avvio::comando_comune(&argomenti, SCHEMA, &migrazioni).await {
        return esito;
    }
    if let Some(esito) = ordito_dati::progetto::comando(&argomenti, SCHEMA, &migrazioni, leggi_modello).await {
        return esito;
    }
    match argomenti.first().map(String::as_str) {
        None => {}
        Some("contratto") => {
            println!("{}", contratto()?);
            return Ok(());
        }
        Some(altro) => anyhow::bail!("comando sconosciuto: {altro}"),
    }

    let db = avvio::connetti(SCHEMA, &migrazioni).await?;
    PrimoAvvio::da_ambiente(leggi_modello).prepara(&db, &avvio::cartella_file()).await?;
    let stato = con_le_regole(Stato::nuovo(db, avvio::base)?);
    // R11: l'assistente, se l'ambiente dice l'endpoint.
    let assistente = ordito_assistente::da_ambiente()?;
    match &assistente {
        Some(f) => tracing::info!(modello = f.modello(), "assistente acceso"),
        None => tracing::info!("assistente spento: manca EPM_AI_URL o EPM_AI_MODELLO"),
    }
    ordito_assistente::configura(assistente);
    // Il modulo dell'ente prima di quelli del pacchetto, che possono dipenderne.
    ordito_dati::moduli::allinea(&stato, vec![ordito_ente::pacchetto()?]).await?;
    ordito_dati::moduli::allinea_dalla_cartella(&stato).await?;
    // R4: il pacchetto d'installazione (moduli, alberi; al primo avvio calendario, lingue ed ente).
    if let Some(p) = pacchetto::dall_ambiente()? {
        pacchetto::allinea(&stato, &p).await?;
    }
    ordito_dati::pianificate::avvia(&stato);
    ordito_dati::indici::avvia(&stato);
    avvio::servi(app(stato)).await
}
