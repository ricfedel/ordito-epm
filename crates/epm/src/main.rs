//! Ordito EPM: piano, indicatori e rendicontazione per enti pubblici e aziende (vedi `PIANO.md`). Sta sopra
//! `ordito-base` (accesso, utenti, ruoli, file, token, webhook) e il motore dei dati (`ordito-dati`), nello schema
//! `epm` del suo database. Ha il modulo dell'ente (ente, esercizi, calendario a fasi, `ordito-ente`), che allinea a
//! ogni avvio, e le sue regole: una fase chiusa ferma le scritture delle collezioni che apre. L'albero e il piano
//! arrivano con R1b e R2.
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

use ordito_base::avvio;
use ordito_dati::Stato;
use ordito_dati::progetto::{PrimoAvvio, leggi_modello};
use sqlx::migrate::Migrator;
use utoipa::OpenApi;
use utoipa_axum::router::OpenApiRouter;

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
    OpenApiRouter::with_openapi(Contratto::openapi()).merge(ordito_base::rotte()).merge(ordito_dati::rotte())
}

/// Il router completo: l'API e l'interfaccia.
pub fn app(stato: Stato) -> axum::Router {
    let (api, _) = rotte().split_for_parts();
    api.with_state(stato).fallback(ordito_base::interfaccia::servi::<Interfaccia>)
}

/// Lo stato con le regole di EPM: il calendario a fasi (`ordito-ente`).
pub fn con_le_regole(stato: Stato) -> Stato {
    stato.con_regole(std::sync::Arc::new(ordito_ente::Calendario::default()))
}

/// Lo schema Postgres di EPM: per ora le tabelle del motore dei dati.
pub const SCHEMA: &str = "epm";

/// Le migrazioni di EPM dopo quelle della base.
pub fn migrazioni() -> Vec<Migrator> {
    vec![ordito_dati::migrazioni(SCHEMA)]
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
    // Il modulo dell'ente prima di quelli del pacchetto, che possono dipenderne.
    ordito_dati::moduli::allinea(&stato, vec![ordito_ente::pacchetto()?]).await?;
    ordito_dati::moduli::allinea_dalla_cartella(&stato).await?;
    ordito_dati::pianificate::avvia(&stato);
    ordito_dati::indici::avvia(&stato);
    avvio::servi(app(stato)).await
}
