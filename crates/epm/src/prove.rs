//! Le prove di R0: il server di EPM parte sul router vero, si entra, il motore dei dati risponde, e il contratto ha
//! le operazioni della base e del motore con i nomi unici che servono a Nucleo.

use axum::http::StatusCode;
use serde_json::{Value, json};
use sqlx::PgPool;

use ordito_dati::banco::{Banco, Prodotto};

const VUOTO: Prodotto = Prodotto {
    schema: crate::SCHEMA,
    migrazioni: crate::migrazioni,
    app: crate::app,
    modello: || serde_json::from_value(json!({ "cartelle": [], "flussi": [], "collezioni": [] })).unwrap(),
    ruoli: || serde_json::from_value(json!([{ "nome": "programmatore", "etichetta": "Programmatore", "permessi": [] }])).unwrap(),
    utenze: &[("admin", "amministratore"), ("anna", "programmatore")],
};

#[sqlx::test(migrations = false)]
async fn il_server_parte_e_si_entra(db: PgPool) {
    let b = Banco::nuovo(db, &VUOTO).await;
    let admin = b.entra("admin").await;
    let (stato, io) = b.chiama("GET", "/accesso/chi", Some(&admin), None).await;
    assert_eq!(stato, StatusCode::OK, "{io}");
    let (stato, m) = b.chiama("GET", "/modello", Some(&admin), None).await;
    assert_eq!((stato, m["collezioni"].clone()), (StatusCode::OK, json!([])), "{m}");
    assert_eq!(b.chiama("GET", "/modello", None, None).await.0, StatusCode::UNAUTHORIZED);
}

#[test]
fn il_contratto_ha_nomi_unici() {
    let c: Value = serde_json::from_str(&crate::contratto().unwrap()).unwrap();
    assert_eq!(c["info"]["title"], json!("Ordito EPM"));
    let mut nomi: Vec<&str> = c["paths"].as_object().unwrap().values()
        .flat_map(|p| p.as_object().unwrap().values().filter_map(|o| o["operationId"].as_str()))
        .collect();
    let quante = nomi.len();
    assert!(quante > 50, "la base e il motore dei dati: {quante}");
    nomi.sort_unstable();
    nomi.dedup();
    assert_eq!(nomi.len(), quante, "operationId ripetuti");
}
