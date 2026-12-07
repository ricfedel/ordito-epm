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

/// Un modulo di prova sopra l'ente: gli obiettivi, che la fase di programmazione apre, e gli appunti, che nessuna fase
/// elenca; tutti e due appartengono a un esercizio.
fn prova() -> Value {
    let collezione = |nome: &str, etichetta: &str| json!({ "nome": nome, "etichetta": etichetta, "icona": "notes", "campi": [
        { "nome": "titolo", "tipo": "stringa", "etichetta": "Titolo" },
        { "nome": "esercizio", "tipo": "m2o", "etichetta": "Esercizio", "collezione": "esercizi" } ] });
    json!({ "nome": "prova", "versione": "1.0.0", "etichetta": "Prova", "dipende": { "ente": "^1.0" },
        "modello": { "collezioni": [collezione("obiettivi", "Obiettivi"), collezione("appunti", "Appunti")] } })
}

/// R1a: l'esercizio e il suo calendario. «Prepara il calendario» scrive le fasi dalle fasi tipo; una collezione che una
/// fase apre si scrive, si modifica e si elimina solo mentre una di quelle fasi è aperta, se no 409 col perché; quelle
/// che nessuna fase elenca, e gli elementi senza esercizio, si scrivono sempre; un esercizio chiuso non si scrive più;
/// spostare un elemento in un esercizio fuori fase è rifiutato.
#[sqlx::test(migrations = false)]
async fn il_calendario_a_fasi(db: PgPool) {
    use chrono::{Duration, Local};
    let mut b = Banco::nuovo(db, &VUOTO).await;
    let admin = b.entra("admin").await;
    let ente = serde_json::to_value(ordito_ente::pacchetto().unwrap()).unwrap();
    for (nome, p) in [("ente", ente), ("prova", prova())] {
        let (stato, e) = b.chiama("PUT", &format!("/moduli/{nome}"), Some(&admin), Some(p)).await;
        assert_eq!(stato, StatusCode::OK, "{nome}: {e}");
    }
    b.app = crate::app(crate::con_le_regole(b.stato.clone()));
    let oggi = Local::now().date_naive();
    let giorno = |n: i64| (oggi + Duration::days(n)).to_string();
    let fai = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, admin) = (&b, &admin);
        async move { b.chiama(metodo, &percorso, Some(admin), corpo).await }
    };

    // L'esercizio 2027, dal primo gennaio al 31 dicembre; il calendario dalle fasi tipo.
    let es = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let (_, e) = fai("GET", format!("/elementi/{es}"), None).await;
    assert_eq!((e["dati"]["dal"].as_str(), e["dati"]["al"].as_str(), e["stato"].as_str()), (Some("2027-01-01"), Some("2027-12-31"), Some("in_preparazione")));
    let (stato, e) = fai("POST", format!("/elementi/{es}/azioni/prepara"), Some(json!({}))).await;
    assert_eq!(stato, StatusCode::OK, "{e}");
    let (_, fasi) = fai("GET", format!("/collezioni/fasi_esercizio/elementi?filtro=dell_esercizio={es}"), None).await;
    let fasi = fasi["righe"].as_array().unwrap().clone();
    let programmazione = fasi.iter().find(|f| f["dati"]["codice"] == "programmazione").unwrap()["id"].as_str().unwrap().to_owned();
    let monitoraggio = fasi.iter().find(|f| f["dati"]["codice"] == "monitoraggio").unwrap()["id"].as_str().unwrap().to_owned();
    let (_, p) = fai("GET", format!("/elementi/{programmazione}"), None).await;
    assert_eq!((fasi.len(), p["dati"]["dal"].as_str(), p["dati"]["al"].as_str()), (4, Some("2026-10-01"), Some("2027-01-31")), "l'anno prima: {p}");
    assert_eq!(fai("POST", format!("/elementi/{es}/azioni/prepara"), Some(json!({}))).await.0, StatusCode::UNPROCESSABLE_ENTITY, "ci sono già");
    let fase = |id: String, dati: Value| fai("PATCH", format!("/elementi/{id}"), Some(json!({ "dati": dati })));

    // La programmazione apre gli obiettivi, ed è aperta.
    assert_eq!(fase(programmazione.clone(), json!({ "collezioni": "obiettivi", "dal": giorno(-10), "al": giorno(10) })).await.0, StatusCode::OK);
    let obiettivo = b.crea(&admin, "obiettivi", json!({ "dati": { "titolo": "Ridurre i tempi", "esercizio": es } })).await;

    // Finita la fase: niente si crea, si modifica o si elimina, e il 409 dice perché.
    assert_eq!(fase(programmazione.clone(), json!({ "al": giorno(-1) })).await.0, StatusCode::OK);
    let (stato, e) = fai("POST", "/collezioni/obiettivi/elementi".into(), Some(json!({ "dati": { "titolo": "Altro", "esercizio": es } }))).await;
    assert_eq!(stato, StatusCode::CONFLICT, "{e}");
    let perche = e["detail"].as_str().unwrap();
    assert!(perche.contains("«Obiettivi» dell'esercizio 2027") && perche.contains("«Programmazione»"), "{perche}");
    assert_eq!(fai("PATCH", format!("/elementi/{obiettivo}"), Some(json!({ "dati": { "titolo": "Ridurli" } }))).await.0, StatusCode::CONFLICT);
    assert_eq!(fai("DELETE", format!("/elementi/{obiettivo}"), None).await.0, StatusCode::CONFLICT);
    // Quello che nessuna fase elenca, e quello senza esercizio, si scrivono.
    b.crea(&admin, "appunti", json!({ "dati": { "titolo": "Nota", "esercizio": es } })).await;
    b.crea(&admin, "obiettivi", json!({ "dati": { "titolo": "Senza esercizio" } })).await;

    // Basta una fase aperta fra quelle che elencano la collezione; una chiusa prima della fine non conta.
    assert_eq!(fase(monitoraggio.clone(), json!({ "collezioni": "obiettivi, appunti", "dal": giorno(-1), "al": giorno(1) })).await.0, StatusCode::OK);
    assert_eq!(fai("PATCH", format!("/elementi/{obiettivo}"), Some(json!({ "dati": { "titolo": "Ridurli" } }))).await.0, StatusCode::OK);
    assert_eq!(fase(monitoraggio.clone(), json!({ "chiusa": true })).await.0, StatusCode::OK);
    let (stato, e) = fai("PATCH", format!("/elementi/{obiettivo}"), Some(json!({ "dati": { "titolo": "Di nuovo" } }))).await;
    assert!(stato == StatusCode::CONFLICT && e["detail"].as_str().unwrap().contains("«Monitoraggio intermedio», chiusa"), "{e}");

    // Spostare un obiettivo da un esercizio senza fasi a uno fuori fase non si può.
    let es28 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2028 } })).await;
    let altro = b.crea(&admin, "obiettivi", json!({ "dati": { "titolo": "Del 2028", "esercizio": es28 } })).await;
    assert_eq!(fai("PATCH", format!("/elementi/{altro}"), Some(json!({ "dati": { "esercizio": es } }))).await.0, StatusCode::CONFLICT);

    // Un esercizio chiuso non si scrive più, neanche quello che nessuna fase elenca; riaperto, sì.
    for t in ["apri", "chiudi"] {
        assert_eq!(fai("POST", format!("/elementi/{es28}/transizioni/{t}"), Some(json!({}))).await.0, StatusCode::OK, "{t}");
    }
    let (stato, e) = fai("POST", "/collezioni/appunti/elementi".into(), Some(json!({ "dati": { "titolo": "Tardi", "esercizio": es28 } }))).await;
    assert_eq!((stato, e["detail"].as_str()), (StatusCode::CONFLICT, Some("L'esercizio 2028 è chiuso: «Appunti» non si scrive più")), "{e}");
    assert_eq!(fai("POST", format!("/elementi/{es28}/transizioni/riapri"), Some(json!({}))).await.0, StatusCode::OK);
    b.crea(&admin, "appunti", json!({ "dati": { "titolo": "Adesso sì", "esercizio": es28 } })).await;
}
