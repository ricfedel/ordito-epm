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
    ruoli: || serde_json::from_value(json!([{ "nome": "programmatore", "etichetta": "Programmatore", "permessi": [] },
        { "nome": "redattore", "etichetta": "Redattore", "permessi": [{ "collezione": "*", "leggere": true, "creare": true, "modificare": true, "eliminare": true }] },
        { "nome": "lettore", "etichetta": "Lettore", "permessi": [{ "collezione": "*", "leggere": true }] }])).unwrap(),
    utenze: &[("admin", "amministratore"), ("anna", "programmatore"), ("bruno", "redattore")],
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

/// Ogni tipo che deriva `ToSchema` ha un nome suo: utoipa di due tipi con lo stesso nome tiene uno solo nel contratto,
/// senza avvisare (il piano aveva un `Indicatore` come quello dei cruscotti del motore). Si guardano i sorgenti di EPM e
/// quelli della base e del motore dei dati di Ordito.
#[test]
fn ogni_schema_del_contratto_ha_un_nome_suo() {
    let radice = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("..");
    let ordito = radice.join("../../AI/NUCLEO/ordito/crates");
    let cartelle = [radice.join("epm/src"), radice.join("ente/src"), radice.join("albero/src"), radice.join("piano/src"), ordito.join("dati/src"), ordito.join("base/src")];
    let mut visti: std::collections::HashMap<String, String> = std::collections::HashMap::new();
    for voce in cartelle.iter().flat_map(|c| std::fs::read_dir(c).unwrap().flatten()) {
        let percorso = voce.path();
        if percorso.extension().is_none_or(|e| e != "rs") || percorso.file_name().unwrap().to_string_lossy().starts_with("._") {
            continue;
        }
        let testo = std::fs::read_to_string(&percorso).unwrap();
        let righe: Vec<&str> = testo.lines().collect();
        for (i, riga) in righe.iter().enumerate() {
            if !(riga.trim_start().starts_with("#[derive(") && riga.contains("ToSchema")) {
                continue;
            }
            for seguente in &righe[i + 1..] {
                let t = seguente.trim_start();
                let d = t.strip_prefix("pub ").unwrap_or(t);
                if let Some(nome) = d.strip_prefix("struct ").or_else(|| d.strip_prefix("enum ")) {
                    let nome = nome.split(|c: char| !c.is_alphanumeric() && c != '_').next().unwrap().to_owned();
                    let dove = percorso.display().to_string();
                    if let Some(prima) = visti.insert(nome.clone(), dove.clone()) {
                        panic!("lo schema «{nome}» è dichiarato due volte: {prima} e {dove}");
                    }
                    break;
                }
            }
        }
    }
    assert!(visti.len() > 60, "{}", visti.len());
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

/// Le strutture di prova per gli alberi: settori e uffici di un esercizio, e un organigramma con i settori sul gradino 1
/// e gli uffici sul 2.
fn strutture() -> Value {
    let collezione = |nome: &str, etichetta: &str, singolare: &str| json!({ "nome": nome, "etichetta": etichetta, "singolare": singolare, "icona": "lan", "campi": [
        { "nome": "nome", "tipo": "stringa", "etichetta": "Nome" },
        { "nome": "responsabile", "tipo": "stringa", "etichetta": "Responsabile" },
        { "nome": "esercizio", "tipo": "m2o", "etichetta": "Esercizio", "collezione": "esercizi" } ] });
    json!({ "nome": "strutture", "versione": "1.0.0", "etichetta": "Strutture", "dipende": { "ente": "^1.0" },
        "modello": { "collezioni": [collezione("settori", "Settori", "Settore"), collezione("uffici", "Uffici", "Ufficio")] } })
}

fn organigramma() -> Value {
    json!({ "nome": "organigramma", "etichetta": "Organigramma", "scala": [
        { "collezione": "settori", "gradino": 1, "titolo": "nome", "riporta": ["nome", "responsabile"] },
        { "collezione": "uffici", "gradino": 2, "titolo": "nome", "riporta": ["nome"] } ] })
}

/// Un banco con l'ente, le strutture, l'organigramma e le regole di EPM; l'amministratore.
async fn banco_con_le_strutture(db: PgPool) -> (Banco, String) {
    let mut b = Banco::nuovo(db, &VUOTO).await;
    let admin = b.entra("admin").await;
    let ente = serde_json::to_value(ordito_ente::pacchetto().unwrap()).unwrap();
    for (nome, p) in [("ente", ente), ("strutture", strutture())] {
        let (stato, e) = b.chiama("PUT", &format!("/moduli/{nome}"), Some(&admin), Some(p)).await;
        assert_eq!(stato, StatusCode::OK, "{nome}: {e}");
    }
    let (stato, e) = b.chiama("PUT", "/alberi/tipi/organigramma", Some(&admin), Some(organigramma())).await;
    assert_eq!(stato, StatusCode::OK, "{e}");
    b.app = crate::app(crate::con_le_regole(b.stato.clone()));
    (b, admin)
}

/// R1b: l'albero per esercizio. La scala dei tipi, i due codici (quello interno non cambia, la posizione segue gli
/// spostamenti), un elemento in un nodo solo e del suo esercizio, la chiusura del sottoalbero, l'elemento di un nodo
/// che non si elimina e non cambia esercizio, il riporto all'esercizio nuovo dei soli nodi aperti, la storia.
#[sqlx::test(migrations = false)]
async fn l_albero_per_esercizio(db: PgPool) {
    let (b, admin) = banco_con_le_strutture(db.clone()).await;
    let fai = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, admin) = (&b, &admin);
        async move { b.chiama(metodo, &percorso, Some(admin), corpo).await }
    };

    // Una scala che nomina una collezione che non c'è, o un titolo che non è di testo, non si scrive: 400 col campo.
    let mut sbagliato = organigramma();
    sbagliato["scala"][1]["collezione"] = json!("reparti");
    assert_eq!(fai("PUT", "/alberi/tipi/organigramma".into(), Some(sbagliato)).await.0, StatusCode::BAD_REQUEST);
    let mut sbagliato = organigramma();
    sbagliato["scala"][0]["titolo"] = json!("esercizio");
    assert_eq!(fai("PUT", "/alberi/tipi/organigramma".into(), Some(sbagliato)).await.0, StatusCode::BAD_REQUEST);
    let (_, tipi) = fai("GET", "/alberi/tipi".into(), None).await;
    assert_eq!(tipi[0]["scala"][1]["collezione"], json!("uffici"), "{tipi}");

    let es27 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let es28 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2028 } })).await;
    let (stato, albero) = fai("POST", "/alberi".into(), Some(json!({ "tipo": "organigramma", "esercizio": es27 }))).await;
    assert_eq!(stato, StatusCode::OK, "{albero}");
    let albero = albero["id"].as_str().unwrap().to_owned();
    assert_eq!(fai("POST", "/alberi".into(), Some(json!({ "tipo": "organigramma", "esercizio": es27 }))).await.0, StatusCode::UNPROCESSABLE_ENTITY, "uno per esercizio");

    let elemento = |c: &'static str, nome: &'static str, es: &str| {
        let es = es.to_owned();
        let (b, admin) = (&b, &admin);
        async move { b.crea(admin, c, json!({ "dati": { "nome": nome, "responsabile": format!("Resp. {nome}"), "esercizio": es } })).await }
    };
    let nodo = |elemento: &str, padre: Option<&str>, codice: Option<&str>, ordine: Option<i32>| {
        fai("POST", format!("/alberi/{albero}/nodi"), Some(json!({ "elemento": elemento, "padre": padre, "codice": codice, "ordine": ordine })))
    };
    let a = elemento("settori", "Affari generali", &es27).await;
    let s = elemento("settori", "Servizi sociali", &es27).await;
    let a1 = elemento("uffici", "Protocollo", &es27).await;
    let a2 = elemento("uffici", "Segreteria", &es27).await;
    let c = elemento("settori", "Contratti", &es27).await;

    // I codici: quello scelto, o quello che dà il server; la posizione dall'ordine.
    let (stato, na) = nodo(&a, None, Some("AG"), None).await;
    assert_eq!((stato, na["codice"].as_str(), na["posizione"].as_str(), na["titolo"].as_str()), (StatusCode::OK, Some("AG"), Some("001"), Some("Affari generali")), "{na}");
    let na = na["id"].as_str().unwrap().to_owned();
    let (_, ns) = nodo(&s, None, None, None).await;
    assert_eq!((ns["codice"].as_str(), ns["posizione"].as_str()), (Some("0001"), Some("002")), "{ns}");
    let ns = ns["id"].as_str().unwrap().to_owned();
    let (_, na1) = nodo(&a1, Some(&na), None, None).await;
    let na1 = na1["id"].as_str().unwrap().to_owned();
    let (_, na2) = nodo(&a2, Some(&na), Some("SEG"), Some(1)).await;
    assert_eq!(na2["posizione"].as_str(), Some("001.001"), "{na2}");
    let na2 = na2["id"].as_str().unwrap().to_owned();
    // Lo stesso gradino sotto si può; uno più alto sotto uno più basso no.
    let (stato, nc) = nodo(&c, Some(&na), None, None).await;
    assert_eq!((stato, nc["posizione"].as_str()), (StatusCode::OK, Some("001.003")), "{nc}");
    let nc = nc["id"].as_str().unwrap().to_owned();
    let altro = elemento("settori", "Polizia locale", &es27).await;
    let (stato, e) = nodo(&altro, Some(&na1), None, None).await;
    assert_eq!(stato, StatusCode::UNPROCESSABLE_ENTITY, "{e}");
    assert!(e["detail"].as_str().unwrap().contains("non sta sotto «Uffici»"), "{e}");

    // Niente elemento in due nodi, di un altro esercizio o fuori dalla scala (422); niente codice doppio (400).
    assert_eq!(nodo(&a1, Some(&ns), None, None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    let del28 = elemento("uffici", "Ragioneria", &es28).await;
    assert_eq!(nodo(&del28, Some(&ns), None, None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(nodo(&es27, None, None, None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(nodo(&altro, None, Some("AG"), None).await.0, StatusCode::BAD_REQUEST);

    // Lo spostamento porta il sottoalbero; la posizione cambia, il codice no; un nodo non va sotto un suo discendente.
    let (stato, e) = fai("POST", format!("/alberi/nodi/{na}/sposta"), Some(json!({ "padre": ns }))).await;
    assert_eq!((stato, e["codice"].as_str(), e["posizione"].as_str()), (StatusCode::OK, Some("AG"), Some("001.001")), "{e}");
    assert_eq!(fai("POST", format!("/alberi/nodi/{ns}/sposta"), Some(json!({ "padre": na2 }))).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    let (stato, e) = fai("POST", format!("/alberi/nodi/{nc}/sposta"), Some(json!({ "padre": na, "ordine": 1 }))).await;
    assert_eq!((stato, e["posizione"].as_str()), (StatusCode::OK, Some("001.001.001")), "{e}");
    let (_, letto) = fai("GET", format!("/alberi/{albero}"), None).await;
    let righe: Vec<(String, String, String)> = letto["nodi"].as_array().unwrap().iter()
        .map(|n| (n["posizione"].as_str().unwrap().into(), n["codice"].as_str().unwrap().into(), n["titolo"].as_str().unwrap().into())).collect();
    let attese = [("001", "0001", "Servizi sociali"), ("001.001", "AG", "Affari generali"), ("001.001.001", "0003", "Contratti"),
        ("001.001.002", "SEG", "Segreteria"), ("001.001.003", "0002", "Protocollo")];
    assert_eq!(righe, attese.map(|(p, c, t)| (p.to_owned(), c.to_owned(), t.to_owned())).to_vec(), "{letto}");
    assert_eq!(letto["albero"]["nodi"], json!(5));

    // L'elemento di un nodo non si elimina e non cambia esercizio: 409, col perché.
    let (stato, e) = fai("DELETE", format!("/elementi/{a1}"), None).await;
    assert_eq!(stato, StatusCode::CONFLICT, "{e}");
    assert!(e["detail"].as_str().unwrap().contains("«Ufficio» sta nel nodo 0002"), "{e}");
    assert_eq!(fai("PATCH", format!("/elementi/{a1}"), Some(json!({ "dati": { "esercizio": es28 } }))).await.0, StatusCode::CONFLICT);
    assert_eq!(fai("PATCH", format!("/elementi/{a1}"), Some(json!({ "dati": { "nome": "Protocollo generale" } }))).await.0, StatusCode::OK);

    // Chiuso un nodo, il suo sottoalbero è chiuso: resta, non si sposta, sotto non si aggiunge niente.
    let (stato, e) = fai("POST", format!("/alberi/nodi/{nc}/chiudi"), None).await;
    assert!(stato == StatusCode::OK && e["chiusoIl"].is_string(), "{e}");
    assert_eq!(fai("POST", format!("/alberi/nodi/{nc}/sposta"), Some(json!({ "padre": ns }))).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    let sotto = elemento("uffici", "Gare", &es27).await;
    assert_eq!(nodo(&sotto, Some(&nc), None, None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(fai("POST", format!("/alberi/nodi/{nc}/chiudi"), None).await.0, StatusCode::UNPROCESSABLE_ENTITY, "già chiuso");

    // Il riporto: un albero nuovo per il 2028 con i nodi aperti, gli stessi codici, elementi nuovi coi campi riportati.
    let (stato, nuovo) = fai("POST", format!("/alberi/{albero}/riporta"), Some(json!({ "esercizio": es28 }))).await;
    assert_eq!((stato, nuovo["nodi"].clone()), (StatusCode::OK, json!(4)), "{nuovo}");
    let (_, letto) = fai("GET", format!("/alberi/{}", nuovo["id"].as_str().unwrap()), None).await;
    let righe: Vec<(String, String)> = letto["nodi"].as_array().unwrap().iter()
        .map(|n| (n["posizione"].as_str().unwrap().into(), n["codice"].as_str().unwrap().into())).collect();
    let attese = [("001", "0001"), ("001.001", "AG"), ("001.001.001", "SEG"), ("001.001.002", "0002")];
    assert_eq!(righe, attese.map(|(p, c)| (p.to_owned(), c.to_owned())).to_vec(), "{letto}");
    let copia = letto["nodi"][3]["elemento"].as_str().unwrap();
    assert_ne!(copia, a1);
    let (_, e) = fai("GET", format!("/elementi/{copia}"), None).await;
    assert_eq!((e["dati"]["nome"].as_str(), e["dati"]["esercizio"].as_str(), e["dati"]["responsabile"].as_str()), (Some("Protocollo generale"), Some(es28.as_str()), None), "{e}");
    let (_, e) = fai("GET", format!("/elementi/{}", letto["nodi"][1]["elemento"].as_str().unwrap()), None).await;
    assert_eq!(e["dati"]["responsabile"].as_str(), Some("Resp. Affari generali"), "{e}");
    assert_eq!(fai("POST", format!("/alberi/{albero}/riporta"), Some(json!({ "esercizio": es28 }))).await.0, StatusCode::UNPROCESSABLE_ENTITY, "c'è già");
    let (_, alberi) = fai("GET", format!("/alberi?esercizio={es28}"), None).await;
    assert_eq!(alberi.as_array().unwrap().len(), 1, "{alberi}");

    // La storia: ogni nodo nato, ogni spostamento e la chiusura.
    let (nati, modificati): (i64, i64) = sqlx::query_as(
        "select count(*) filter (where azione = 'creato'), count(*) filter (where azione = 'modificato') from base.storia where risorsa = 'albero_nodo'")
        .fetch_one(&db).await.unwrap();
    assert_eq!(nati, 9, "5 nel 2027 e 4 riportati");
    assert!(modificati >= 5, "spostamenti e chiusura: {modificati}");

    // Chi non ha la risorsa `_alberi` non li vede.
    let anna = b.entra("anna").await;
    assert_eq!(b.chiama("GET", &format!("/alberi/{albero}"), Some(&anna), None).await.0, StatusCode::FORBIDDEN);
}

/// La misura di §4: un albero di qualche migliaio di nodi (`ORDITO_MISURA_NODI`, 3.000 se manca) si legge intero, coi
/// titoli, e si riporta all'esercizio nuovo. `cargo test -p ordito-epm misura_albero -- --ignored --nocapture`.
#[sqlx::test(migrations = false)]
#[ignore]
async fn misura_albero(db: PgPool) {
    use ordito_dati::storia::{Lavoro, Motivo};
    use std::time::Instant;
    let quanti: usize = std::env::var("ORDITO_MISURA_NODI").ok().and_then(|n| n.parse().ok()).unwrap_or(3000);
    let (b, admin) = banco_con_le_strutture(db.clone()).await;
    let es27 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let es28 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2028 } })).await;
    let (_, albero) = b.chiama("POST", "/alberi", Some(&admin), Some(json!({ "tipo": "organigramma", "esercizio": es27 }))).await;
    let albero = albero["id"].as_str().unwrap().to_owned();

    // Gli elementi in un lavoro solo; i nodi dall'API, cento settori con i loro uffici.
    let (_, chi) = b.chiama("GET", "/accesso/chi", Some(&admin), None).await;
    let chi = ordito_base::contesto::leggi_chi(&b.stato.db, chi["id"].as_str().unwrap().parse().unwrap()).await.unwrap();
    let modello = b.stato.modello().await.unwrap();
    let mut lavoro = Lavoro::apri(&b.stato, &chi, Motivo::Seme, None).await.unwrap();
    let mut elementi = Vec::with_capacity(quanti);
    for i in 0..quanti {
        let c = modello.collezione(if i % 30 == 0 { "settori" } else { "uffici" }).unwrap();
        let dati = json!({ "nome": format!("Struttura {i}"), "responsabile": "Resp.", "esercizio": es27 }).as_object().unwrap().clone();
        elementi.push((c.nome.clone(), ordito_dati::elementi::inserisci(&mut lavoro, &chi, c, None, &dati, None, None).await.unwrap()));
    }
    lavoro.chiudi().await.unwrap();
    let inizio = Instant::now();
    let mut settore = String::new();
    for (c, id) in &elementi {
        let padre = (c == "uffici").then(|| settore.clone());
        let (stato, n) = b.chiama("POST", &format!("/alberi/{albero}/nodi"), Some(&admin), Some(json!({ "elemento": id, "padre": padre }))).await;
        assert_eq!(stato, StatusCode::OK, "{n}");
        if c == "settori" {
            settore = n["id"].as_str().unwrap().to_owned();
        }
    }
    let scrittura = inizio.elapsed();

    let mut tempi = Vec::new();
    for _ in 0..5 {
        let inizio = Instant::now();
        let (stato, letto) = b.chiama("GET", &format!("/alberi/{albero}"), Some(&admin), None).await;
        tempi.push(inizio.elapsed());
        assert_eq!((stato, letto["nodi"].as_array().unwrap().len()), (StatusCode::OK, quanti));
    }
    tempi.sort();
    let inizio = Instant::now();
    let (stato, nuovo) = b.chiama("POST", &format!("/alberi/{albero}/riporta"), Some(&admin), Some(json!({ "esercizio": es28 }))).await;
    let riporto = inizio.elapsed();
    assert_eq!((stato, nuovo["nodi"].as_i64()), (StatusCode::OK, Some(quanti as i64)), "{nuovo}");
    println!("{quanti} nodi: un nodo nuovo {:.1} ms in media; l'albero intero si legge in {:.1} ms (il migliore di 5), {:.1} ms (il mediano); il riporto {:.0} ms",
        scrittura.as_secs_f64() * 1000.0 / quanti as f64, tempi[0].as_secs_f64() * 1000.0, tempi[2].as_secs_f64() * 1000.0, riporto.as_secs_f64() * 1000.0);
}

/// R1c: le persone, gli incarichi e i profili per esercizio. Un incarico sta su una struttura dell'albero
/// dell'esercizio e dentro le sue date; i periodi dello stesso tipo non si sovrappongono per una persona, e per un tipo
/// unico (il responsabile) nemmeno fra persone diverse; una modifica si giudica coi dati di prima più quelli nuovi.
/// Chi non è amministratore scrive in un esercizio solo col profilo che ha lì, e solo quello che il suo ruolo permette.
#[sqlx::test(migrations = false)]
async fn persone_incarichi_e_profili(db: PgPool) {
    let (b, admin) = banco_con_le_strutture(db).await;
    let fai = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, admin) = (&b, &admin);
        async move { b.chiama(metodo, &percorso, Some(admin), corpo).await }
    };
    let es27 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let es28 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2028 } })).await;
    let (_, albero) = fai("POST", "/alberi".into(), Some(json!({ "tipo": "organigramma", "esercizio": es27 }))).await;
    let albero = albero["id"].as_str().unwrap().to_owned();
    let settore = |nome: &'static str, es: Option<&str>| {
        let es = es.map(str::to_owned);
        let (b, admin) = (&b, &admin);
        async move { b.crea(admin, "settori", json!({ "dati": { "nome": nome, "esercizio": es } })).await }
    };
    let a = settore("Affari generali", Some(&es27)).await;
    let fuori = settore("Fuori dall'albero", Some(&es27)).await;
    let u = b.crea(&admin, "uffici", json!({ "dati": { "nome": "Protocollo", "esercizio": es27 } })).await;
    let (_, na) = fai("POST", format!("/alberi/{albero}/nodi"), Some(json!({ "elemento": a }))).await;
    let (stato, e) = fai("POST", format!("/alberi/{albero}/nodi"), Some(json!({ "elemento": u, "padre": na["id"] }))).await;
    assert_eq!(stato, StatusCode::OK, "{e}");

    let (_, tipi) = fai("GET", "/collezioni/tipi_incarico/elementi".into(), None).await;
    let tipo = |nome: &str| tipi["righe"].as_array().unwrap().iter().find(|t| t["dati"]["nome"] == nome).unwrap()["id"].as_str().unwrap().to_owned();
    let (responsabile, referente) = (tipo("Responsabile"), tipo("Referente"));
    let bruno = b.entra("bruno").await;
    let (_, io) = b.chiama("GET", "/accesso/chi", Some(&bruno), None).await;
    let mario = b.crea(&admin, "persone", json!({ "dati": { "cognome": "Rossi", "nome": "Mario" } })).await;
    let luigi = b.crea(&admin, "persone", json!({ "dati": { "cognome": "Verdi", "nome": "Luigi" } })).await;
    let pb = b.crea(&admin, "persone", json!({ "dati": { "cognome": "Bianchi", "nome": "Bruno", "utente": io["id"] } })).await;

    let incarico = |persona: &str, tipo: &str, struttura: &str, dal: &str, al: Option<&str>| {
        let dati = json!({ "persona": persona, "tipo": tipo, "struttura": struttura, "esercizio": es27, "dal": dal, "al": al });
        fai("POST", "/collezioni/incarichi/elementi".into(), Some(json!({ "dati": dati })))
    };
    // Il responsabile: uno per struttura alla volta.
    assert_eq!(incarico(&mario, &responsabile, &a, "2027-01-01", Some("2027-06-30")).await.0, StatusCode::CREATED);
    let (stato, e) = incarico(&luigi, &responsabile, &a, "2027-06-01", None).await;
    assert_eq!(stato, StatusCode::UNPROCESSABLE_ENTITY, "{e}");
    assert!(e["detail"].as_str().unwrap().contains("«Responsabile» di questa struttura è già di Rossi Mario dal 01/01/2027 al 30/06/2027"), "{e}");
    let (stato, l1) = incarico(&luigi, &responsabile, &a, "2027-07-01", None).await;
    assert_eq!(stato, StatusCode::CREATED, "{l1}");
    assert_eq!(incarico(&mario, &responsabile, &u, "2027-03-01", None).await.0, StatusCode::CREATED, "un'altra struttura");
    // Un tipo non unico: più persone insieme, ma una persona non due volte negli stessi giorni.
    assert_eq!(incarico(&mario, &referente, &a, "2027-02-01", Some("2027-03-31")).await.0, StatusCode::CREATED);
    assert_eq!(incarico(&mario, &referente, &a, "2027-03-15", Some("2027-04-30")).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(incarico(&luigi, &referente, &a, "2027-03-01", Some("2027-05-01")).await.0, StatusCode::CREATED);
    // Una modifica si giudica con quello che c'era: spostare l'inizio dentro il periodo di Mario non si può.
    let l1 = l1["id"].as_str().unwrap();
    assert_eq!(fai("PATCH", format!("/elementi/{l1}"), Some(json!({ "dati": { "dal": "2027-06-15" } }))).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(fai("PATCH", format!("/elementi/{l1}"), Some(json!({ "dati": { "al": "2027-12-31" } }))).await.0, StatusCode::OK);
    // La struttura sta nell'albero dell'esercizio; le date dentro l'esercizio.
    let (stato, e) = incarico(&luigi, &referente, &fuori, "2027-01-01", None).await;
    assert!(stato == StatusCode::UNPROCESSABLE_ENTITY && e["detail"].as_str().unwrap().contains("nodo aperto"), "{e}");
    assert_eq!(incarico(&luigi, &referente, &u, "2026-12-01", None).await.0, StatusCode::UNPROCESSABLE_ENTITY);

    // I profili: senza, Bruno non scrive nel 2027 anche se il suo ruolo lo permette; col profilo di lettore nemmeno.
    let crea = |es: Option<&str>| {
        let corpo = json!({ "dati": { "nome": "Di Bruno", "esercizio": es } });
        let (b, bruno) = (&b, &bruno);
        async move { b.chiama("POST", "/collezioni/settori/elementi", Some(bruno), Some(corpo)).await }
    };
    let (stato, e) = crea(Some(&es27)).await;
    assert_eq!((stato, e["detail"].as_str()), (StatusCode::FORBIDDEN, Some("Non hai un profilo nell'esercizio 2027: «Settori» non la scrivi")), "{e}");
    let profilo = b.crea(&admin, "profili", json!({ "dati": { "persona": pb, "esercizio": es27, "ruolo": "lettore" } })).await;
    let (stato, e) = crea(Some(&es27)).await;
    assert!(stato == StatusCode::FORBIDDEN && e["detail"].as_str().unwrap().contains("(«lettore»)"), "{e}");
    assert_eq!(fai("POST", "/collezioni/profili/elementi".into(), Some(json!({ "dati": { "persona": pb, "esercizio": es27, "ruolo": "redattore" } }))).await.0, StatusCode::UNPROCESSABLE_ENTITY, "uno per esercizio");
    assert_eq!(fai("POST", "/collezioni/profili/elementi".into(), Some(json!({ "dati": { "persona": pb, "esercizio": es28, "ruolo": "nessuno" } }))).await.0, StatusCode::UNPROCESSABLE_ENTITY, "il ruolo c'è");
    // Col profilo di redattore scrive nel 2027, non nel 2028; quello senza esercizio sempre.
    assert_eq!(fai("PATCH", format!("/elementi/{profilo}"), Some(json!({ "dati": { "ruolo": "redattore" } }))).await.0, StatusCode::OK);
    let (stato, mio) = crea(Some(&es27)).await;
    assert_eq!(stato, StatusCode::CREATED, "{mio}");
    assert_eq!(crea(Some(&es28)).await.0, StatusCode::FORBIDDEN);
    assert_eq!(crea(None).await.0, StatusCode::CREATED);
    let (stato, e) = b.chiama("DELETE", &format!("/elementi/{}", mio["id"].as_str().unwrap()), Some(&bruno), None).await;
    assert!(stato.is_success(), "{stato} {e}");
}

/// La programmazione di prova: obiettivi strategici, operativi e azioni di un esercizio, e il tipo d'albero «piano»:
/// gli operativi portano indicatori con la validazione, le azioni indicatori senza.
fn programmazione() -> Value {
    let collezione = |nome: &str, etichetta: &str| json!({ "nome": nome, "etichetta": etichetta, "icona": "flag", "campi": [
        { "nome": "titolo", "tipo": "stringa", "etichetta": "Titolo" },
        { "nome": "esercizio", "tipo": "m2o", "etichetta": "Esercizio", "collezione": "esercizi" } ] });
    json!({ "nome": "programmazione", "versione": "1.0.0", "etichetta": "Programmazione", "dipende": { "ente": "^1.0" },
        "modello": { "collezioni": [collezione("strategici", "Obiettivi strategici"), collezione("operativi", "Obiettivi operativi"), collezione("azioni", "Azioni")] } })
}

fn tipo_piano() -> Value {
    json!({ "nome": "piano", "etichetta": "Piano della performance", "scala": [
        { "collezione": "strategici", "gradino": 1, "riporta": ["titolo"] },
        { "collezione": "operativi", "gradino": 2, "riporta": ["titolo"], "indicatori": true, "validazione": true },
        { "collezione": "azioni", "gradino": 3, "riporta": ["titolo"], "indicatori": true } ] })
}

async fn banco_col_piano(db: PgPool) -> (Banco, String) {
    let (mut b, admin) = banco_con_le_strutture(db).await;
    let (stato, e) = b.chiama("PUT", "/moduli/programmazione", Some(&admin), Some(programmazione())).await;
    assert_eq!(stato, StatusCode::OK, "{e}");
    let (stato, e) = b.chiama("PUT", "/alberi/tipi/piano", Some(&admin), Some(tipo_piano())).await;
    assert_eq!(stato, StatusCode::OK, "{e}");
    b.app = crate::app(crate::con_le_regole(b.stato.clone()));
    (b, admin)
}

/// R2a: indicatori e valori. Gli indicatori stanno dove la scala lo dice; lo scostamento segue l'andamento; un
/// consuntivo fuori target vuole la motivazione; lo stato sul valore (proposto, respinto col motivo, validato; un
/// validato riscritto torna in lavorazione); senza validazione un valore scritto è validato; nodi e indicatori chiusi
/// non si scrivono; il calendario (`_target`) e i profili valgono anche qui; il riporto all'esercizio nuovo.
#[sqlx::test(migrations = false)]
async fn indicatori_e_valori(db: PgPool) {
    let (b, admin) = banco_col_piano(db.clone()).await;
    let fai = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, admin) = (&b, &admin);
        async move { b.chiama(metodo, &percorso, Some(admin), corpo).await }
    };
    let es27 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let es28 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2028 } })).await;
    let (_, albero) = fai("POST", "/alberi".into(), Some(json!({ "tipo": "piano", "esercizio": es27 }))).await;
    let albero = albero["id"].as_str().unwrap().to_owned();
    let nodo = |c: &'static str, titolo: &'static str, padre: Option<String>| {
        let (b, admin, albero, es27) = (&b, &admin, &albero, &es27);
        async move {
            let e = b.crea(admin, c, json!({ "dati": { "titolo": titolo, "esercizio": es27 } })).await;
            let (stato, n) = b.chiama("POST", &format!("/alberi/{albero}/nodi"), Some(admin), Some(json!({ "elemento": e, "padre": padre }))).await;
            assert_eq!(stato, StatusCode::OK, "{n}");
            n["id"].as_str().unwrap().to_owned()
        }
    };
    let s = nodo("strategici", "Una città semplice", None).await;
    let o = nodo("operativi", "Ridurre i tempi di risposta", Some(s.clone())).await;
    let a = nodo("azioni", "Sportello unico digitale", Some(o.clone())).await;

    // Solo dove la scala lo dice.
    let tempi = json!({ "nome": "Tempi medi di risposta", "unita": "giorni", "andamento": "decrescente", "periodicita": "semestrale", "decimali": 1, "base": 30 });
    let (stato, e) = fai("POST", format!("/piano/nodi/{s}/indicatori"), Some(tempi.clone())).await;
    assert_eq!(stato, StatusCode::UNPROCESSABLE_ENTITY, "{e}");
    let (stato, ind) = fai("POST", format!("/piano/nodi/{o}/indicatori"), Some(tempi)).await;
    assert_eq!(stato, StatusCode::OK, "{ind}");
    assert_eq!((ind["codice"].as_str(), ind["valori"].as_array().unwrap().len(), ind["validazione"].as_bool()), (Some("I1"), 2, Some(true)), "{ind}");
    assert_eq!(ind["valori"][1]["etichetta"], json!("2° semestre"));
    let io = ind["id"].as_str().unwrap().to_owned();
    let (_, ind) = fai("POST", format!("/piano/nodi/{a}/indicatori"), Some(json!({ "nome": "Pratiche online", "unita": "%", "andamento": "crescente", "periodicita": "annuale" }))).await;
    assert_eq!(ind["validazione"], json!(false), "{ind}");
    let ia = ind["id"].as_str().unwrap().to_owned();

    let scrivi = |id: &str, periodo: i32, v: Value| fai("PUT", format!("/piano/indicatori/{id}/valori/{periodo}"), Some(v));
    let transita = |id: &str, periodo: i32, t: &str, corpo: Value| fai("POST", format!("/piano/indicatori/{id}/valori/{periodo}/{t}"), Some(corpo));
    let stato_di = |ind: &Value, periodo: usize| ind["valori"][periodo - 1]["stato"].as_str().unwrap().to_owned();

    // Lo scostamento secondo l'andamento, coi decimali dell'indicatore.
    let (stato, ind) = scrivi(&io, 1, json!({ "target": 25, "consuntivo": 27.04 })).await;
    assert_eq!(stato, StatusCode::OK, "{ind}");
    let v = &ind["valori"][0];
    assert_eq!((v["consuntivo"].as_f64(), v["scostamento"].as_f64(), v["fuoriTarget"].as_bool(), v["stato"].as_str()), (Some(27.0), Some(-2.0), Some(true), Some("in_lavorazione")), "{v}");
    // Fuori target non si propone senza motivazione; poi proposto, respinto col motivo, riproposto, validato.
    assert_eq!(transita(&io, 1, "proponi", json!({})).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    scrivi(&io, 1, json!({ "target": 25, "consuntivo": 27, "motivazione": "Due mesi di personale ridotto" })).await;
    let (_, ind) = transita(&io, 1, "proponi", json!({})).await;
    assert_eq!(stato_di(&ind, 1), "proposto");
    assert_eq!(transita(&io, 1, "respingi", json!({})).await.0, StatusCode::BAD_REQUEST, "senza motivo");
    let (_, ind) = transita(&io, 1, "respingi", json!({ "motivo": "Manca la fonte del dato" })).await;
    assert_eq!((stato_di(&ind, 1), ind["valori"][0]["motivo"].as_str()), ("respinto".into(), Some("Manca la fonte del dato")));
    transita(&io, 1, "proponi", json!({})).await;
    let (stato, ind) = transita(&io, 1, "valida", json!({})).await;
    assert_eq!((stato, stato_di(&ind, 1)), (StatusCode::OK, "validato".into()), "{ind}");
    assert_eq!(transita(&io, 1, "valida", json!({})).await.0, StatusCode::CONFLICT);
    // Riscritto, torna in lavorazione; uguale, resta com'è.
    let (_, ind) = scrivi(&io, 1, json!({ "target": 25, "consuntivo": 27, "motivazione": "Due mesi di personale ridotto" })).await;
    assert_eq!(stato_di(&ind, 1), "validato", "niente di cambiato");
    let (_, ind) = scrivi(&io, 1, json!({ "target": 25, "consuntivo": 26, "motivazione": "Recuperato in parte" })).await;
    assert_eq!(stato_di(&ind, 1), "in_lavorazione");
    assert_eq!(scrivi(&io, 3, json!({ "target": 1 })).await.0, StatusCode::BAD_REQUEST, "un semestrale ha due periodi");
    let (stato, e) = fai("PATCH", format!("/piano/indicatori/{io}"), Some(json!({ "periodicita": "mensile" }))).await;
    assert_eq!(stato, StatusCode::UNPROCESSABLE_ENTITY, "{e}");

    // Senza validazione: scritto è validato, e fuori target vuole subito la motivazione; le transizioni non ci sono.
    assert_eq!(scrivi(&ia, 1, json!({ "target": 60, "consuntivo": 55 })).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    let (_, ind) = scrivi(&ia, 1, json!({ "target": 60, "consuntivo": 55, "motivazione": "Avvio a marzo" })).await;
    assert_eq!(stato_di(&ind, 1), "validato");
    assert_eq!(transita(&ia, 1, "proponi", json!({})).await.0, StatusCode::UNPROCESSABLE_ENTITY);

    // La consuntivazione: tutto l'albero, nell'ordine dei nodi.
    let (_, piano) = fai("GET", format!("/piano/alberi/{albero}"), None).await;
    let codici: Vec<&str> = piano.as_array().unwrap().iter().map(|i| i["nome"].as_str().unwrap()).collect();
    assert_eq!(codici, ["Tempi medi di risposta", "Pratiche online"], "{piano}");

    // Chi non ha `_piano` non lo vede; chi ce l'ha ma non ha un profilo nell'esercizio non lo scrive.
    let anna = b.entra("anna").await;
    assert_eq!(b.chiama("GET", &format!("/piano/alberi/{albero}"), Some(&anna), None).await.0, StatusCode::FORBIDDEN);
    let bruno = b.entra("bruno").await;
    let (stato, e) = b.chiama("PUT", &format!("/piano/indicatori/{io}/valori/2"), Some(&bruno), Some(json!({ "target": 24 }))).await;
    assert_eq!(stato, StatusCode::FORBIDDEN, "{e}");

    // Il calendario: in una fase che apre `_target` e non è aperta, i target non si scrivono; i consuntivi sì.
    assert_eq!(fai("POST", format!("/elementi/{es27}/azioni/prepara"), Some(json!({}))).await.0, StatusCode::OK);
    let (_, fasi) = fai("GET", format!("/collezioni/fasi_esercizio/elementi?filtro=dell_esercizio={es27}"), None).await;
    let prog = fasi["righe"].as_array().unwrap().iter().find(|f| f["dati"]["codice"] == "programmazione").unwrap()["id"].as_str().unwrap().to_owned();
    let ieri = (chrono::Local::now().date_naive() - chrono::Duration::days(1)).to_string();
    assert_eq!(fai("PATCH", format!("/elementi/{prog}"), Some(json!({ "dati": { "collezioni": "_target", "dal": "2026-01-01", "al": ieri } }))).await.0, StatusCode::OK);
    let (stato, e) = scrivi(&io, 2, json!({ "target": 24 })).await;
    assert!(stato == StatusCode::CONFLICT && e["detail"].as_str().unwrap().contains("«Target del piano» dell'esercizio 2027"), "{e}");
    assert_eq!(scrivi(&io, 2, json!({ "consuntivo": 23 })).await.0, StatusCode::OK);
    assert_eq!(fai("POST", format!("/piano/nodi/{a}/indicatori"), Some(json!({ "nome": "Altro", "andamento": "crescente", "periodicita": "annuale" }))).await.0, StatusCode::CONFLICT);
    assert_eq!(fai("PATCH", format!("/elementi/{prog}"), Some(json!({ "dati": { "collezioni": "" } }))).await.0, StatusCode::OK);

    // Un nodo chiuso: i suoi indicatori non si scrivono e non si riportano.
    assert_eq!(fai("POST", format!("/alberi/nodi/{a}/chiudi"), None).await.0, StatusCode::OK);
    assert_eq!(scrivi(&ia, 1, json!({ "target": 70 })).await.0, StatusCode::UNPROCESSABLE_ENTITY);

    // Il riporto: l'albero, poi il piano; la base è l'ultimo consuntivo.
    let (_, nuovo) = fai("POST", format!("/alberi/{albero}/riporta"), Some(json!({ "esercizio": es28 }))).await;
    let nuovo = nuovo["id"].as_str().unwrap().to_owned();
    let (stato, r) = fai("POST", "/piano/riporta".into(), Some(json!({ "da": albero, "a": nuovo }))).await;
    assert_eq!((stato, r["indicatori"].as_i64()), (StatusCode::OK, Some(1)), "{r}");
    let (_, piano) = fai("GET", format!("/piano/alberi/{nuovo}"), None).await;
    let i = &piano[0];
    assert_eq!((i["codice"].as_str(), i["base"].as_f64(), i["valori"][0]["target"].is_null(), i["valori"][0]["stato"].as_str()), (Some("I1"), Some(23.0), true, Some("in_lavorazione")), "{piano}");
    assert_eq!(fai("POST", "/piano/riporta".into(), Some(json!({ "da": albero, "a": nuovo }))).await.1["indicatori"], json!(0), "già riportato");

    let (righe,): (i64,) = sqlx::query_as("select count(*) from base.storia where risorsa in ('indicatore', 'valore')").fetch_one(&db).await.unwrap();
    assert!(righe >= 12, "la storia del piano: {righe}");
}

/// Il criterio di R2: un piano di cento nodi del Comune d'esempio (4 obiettivi strategici, 16 operativi, 80 azioni) si
/// scrive, si consuntiva e si valida.
#[sqlx::test(migrations = false)]
async fn un_piano_di_cento_nodi(db: PgPool) {
    use std::time::Instant;
    let (b, admin) = banco_col_piano(db).await;
    let inizio = Instant::now();
    let es = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let (_, albero) = b.chiama("POST", "/alberi", Some(&admin), Some(json!({ "tipo": "piano", "esercizio": es }))).await;
    let albero = albero["id"].as_str().unwrap().to_owned();
    let nodo = |c: &'static str, titolo: String, padre: Option<String>| {
        let (b, admin, albero, es) = (&b, &admin, &albero, &es);
        async move {
            let e = b.crea(admin, c, json!({ "dati": { "titolo": titolo, "esercizio": es } })).await;
            let (_, n) = b.chiama("POST", &format!("/alberi/{albero}/nodi"), Some(admin), Some(json!({ "elemento": e, "padre": padre }))).await;
            n["id"].as_str().unwrap().to_owned()
        }
    };
    let chiama = |metodo: &'static str, percorso: String, corpo: Value| {
        let (b, admin) = (&b, &admin);
        async move {
            let (stato, r) = b.chiama(metodo, &percorso, Some(admin), Some(corpo)).await;
            assert_eq!(stato, StatusCode::OK, "{percorso}: {r}");
            r
        }
    };
    let mut operativi = Vec::new();
    let mut azioni = Vec::new();
    for s in 1..=4 {
        let ns = nodo("strategici", format!("Strategico {s}"), None).await;
        for o in 1..=4 {
            let no = nodo("operativi", format!("Operativo {s}.{o}"), Some(ns.clone())).await;
            let i = chiama("POST", format!("/piano/nodi/{no}/indicatori"), json!({ "nome": "Tempi", "andamento": "decrescente", "periodicita": "semestrale" })).await;
            operativi.push(i["id"].as_str().unwrap().to_owned());
            for a in 1..=5 {
                let na = nodo("azioni", format!("Azione {s}.{o}.{a}"), Some(no.clone())).await;
                let i = chiama("POST", format!("/piano/nodi/{na}/indicatori"), json!({ "nome": "Avanzamento", "unita": "%", "andamento": "crescente", "periodicita": "annuale" })).await;
                azioni.push(i["id"].as_str().unwrap().to_owned());
            }
        }
    }
    let (_, letto) = b.chiama("GET", &format!("/alberi/{albero}"), Some(&admin), None).await;
    assert_eq!(letto["nodi"].as_array().unwrap().len(), 100);
    for i in &operativi {
        for p in 1..=2 {
            chiama("PUT", format!("/piano/indicatori/{i}/valori/{p}"), json!({ "target": 20, "consuntivo": 18 })).await;
            chiama("POST", format!("/piano/indicatori/{i}/valori/{p}/proponi"), json!({})).await;
            chiama("POST", format!("/piano/indicatori/{i}/valori/{p}/valida"), json!({})).await;
        }
    }
    for i in &azioni {
        chiama("PUT", format!("/piano/indicatori/{i}/valori/1"), json!({ "target": 100, "consuntivo": 100 })).await;
    }
    let (_, piano) = b.chiama("GET", &format!("/piano/alberi/{albero}"), Some(&admin), None).await;
    let piano = piano.as_array().unwrap();
    assert_eq!(piano.len(), 96);
    assert!(piano.iter().flat_map(|i| i["valori"].as_array().unwrap()).all(|v| v["stato"] == "validato" && v["fuoriTarget"] == false));
    println!("un piano di cento nodi scritto, consuntivato e validato in {:.1} s", inizio.elapsed().as_secs_f64());
}

/// R3a, prova §8.2: un nodo cambiato tre volte, `?alla=` dà i tre stati esatti; lo stesso per un target e per lo
/// spostamento e la chiusura di un nodo. Il confronto dice che cosa è cambiato fra due revisioni, senza i consuntivi.
#[sqlx::test(migrations = false)]
async fn il_piano_com_era(db: PgPool) {
    let (b, admin) = banco_col_piano(db.clone()).await;
    let fai = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, admin) = (&b, &admin);
        async move { b.chiama(metodo, &percorso, Some(admin), corpo).await }
    };
    let es27 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let (_, albero) = fai("POST", "/alberi".into(), Some(json!({ "tipo": "piano", "esercizio": es27 }))).await;
    let albero = albero["id"].as_str().unwrap().to_owned();
    let nodo = |c: &'static str, titolo: &'static str, padre: Option<String>| {
        let (b, admin, albero, es27) = (&b, &admin, &albero, &es27);
        async move {
            let e = b.crea(admin, c, json!({ "dati": { "titolo": titolo, "esercizio": es27 } })).await;
            let (stato, n) = b.chiama("POST", &format!("/alberi/{albero}/nodi"), Some(admin), Some(json!({ "elemento": e, "padre": padre }))).await;
            assert_eq!(stato, StatusCode::OK, "{n}");
            (n["id"].as_str().unwrap().to_owned(), e)
        }
    };
    let ultima = || async { fai("GET", format!("/piano/alberi/{albero}/revisioni"), None).await.1[0]["revisione"].as_i64().unwrap() };
    let alla = |r: i64| fai("GET", format!("/piano/alberi/{albero}/stato?alla={r}"), None);

    let (s1, _) = nodo("strategici", "Una città semplice", None).await;
    let (s2, _) = nodo("strategici", "Una città sostenibile", None).await;
    let (o, eo) = nodo("operativi", "Tempi brevi", Some(s1.clone())).await;
    let (_, ind) = fai("POST", format!("/piano/nodi/{o}/indicatori"), Some(json!({ "nome": "Tempi medi", "andamento": "decrescente", "periodicita": "annuale" }))).await;
    let io = ind["id"].as_str().unwrap().to_owned();
    let r0 = ultima().await;

    // Tre cambi del titolo e del target, alternati.
    let mut revisioni = Vec::new();
    for (titolo, target) in [("Tempi più brevi", 30), ("Tempi molto più brevi", 25), ("Risposte in venti giorni", 20)] {
        let (stato, e) = fai("PATCH", format!("/elementi/{eo}"), Some(json!({ "dati": { "titolo": titolo } }))).await;
        assert_eq!(stato, StatusCode::OK, "{e}");
        let (stato, e) = fai("PUT", format!("/piano/indicatori/{io}/valori/1"), Some(json!({ "target": target }))).await;
        assert_eq!(stato, StatusCode::OK, "{e}");
        revisioni.push((ultima().await, titolo, target));
    }
    let nodo_in = |p: &Value, id: &str| p["nodi"].as_array().unwrap().iter().find(|n| n["id"] == json!(id)).cloned();
    for (r, titolo, target) in &revisioni {
        let (stato, p) = alla(*r).await;
        assert_eq!(stato, StatusCode::OK, "{p}");
        let n = nodo_in(&p, &o).unwrap();
        assert_eq!((n["titolo"].as_str(), n["dati"]["titolo"].as_str(), n["posizione"].as_str()), (Some(*titolo), Some(*titolo), Some("001.001")), "alla {r}");
        assert_eq!(p["indicatori"][0]["valori"][0]["target"].as_f64(), Some(f64::from(*target)), "alla {r}");
    }
    let (_, p) = alla(r0).await;
    assert_eq!((nodo_in(&p, &o).unwrap()["titolo"].as_str(), p["indicatori"][0]["valori"][0]["target"].as_f64()), (Some("Tempi brevi"), None), "prima dei cambi");
    // Il consuntivo scritto dopo non cambia il passato.
    fai("PUT", format!("/piano/indicatori/{io}/valori/1"), Some(json!({ "target": 20, "consuntivo": 22, "motivazione": "Ferie" }))).await;
    let (_, p) = alla(revisioni[2].0).await;
    assert_eq!(p["indicatori"][0]["valori"][0]["consuntivo"], Value::Null);

    // Spostato sotto l'altro strategico, poi chiuso: la posizione e la chiusura di allora.
    let (stato, e) = fai("POST", format!("/alberi/nodi/{o}/sposta"), Some(json!({ "padre": s2 }))).await;
    assert_eq!(stato, StatusCode::OK, "{e}");
    let spostato = ultima().await;
    let (stato, e) = fai("POST", format!("/alberi/nodi/{o}/chiudi"), None).await;
    assert_eq!(stato, StatusCode::OK, "{e}");
    let chiuso = ultima().await;
    let (_, p) = alla(spostato).await;
    let n = nodo_in(&p, &o).unwrap();
    assert_eq!((n["posizione"].as_str(), n["chiuso"].as_bool()), (Some("002.001"), Some(false)), "{n}");
    let (_, p) = alla(chiuso).await;
    assert_eq!(nodo_in(&p, &o).unwrap()["chiuso"], json!(true));
    // Un nodo nato dopo non c'è.
    let (tardi, _) = nodo("strategici", "Una città che accoglie", None).await;
    assert!(nodo_in(&alla(chiuso).await.1, &tardi).is_none());
    assert!(nodo_in(&alla(ultima().await).await.1, &tardi).is_some());

    // Il confronto: dal piano iniziale a dopo la chiusura.
    let (stato, c) = fai("GET", format!("/piano/alberi/{albero}/confronto?da={r0}&a={chiuso}"), None).await;
    assert_eq!(stato, StatusCode::OK, "{c}");
    let n = &c["nodi"].as_array().unwrap();
    assert_eq!(n.len(), 1, "solo l'operativo: {c}");
    let campi: Vec<&str> = n[0]["campi"].as_array().unwrap().iter().map(|c| c["campo"].as_str().unwrap()).collect();
    assert_eq!((n[0]["cambio"].as_str(), campi), (Some("chiuso"), vec!["posizione", "padre", "chiuso", "titolo"]), "{c}");
    let t = &c["indicatori"][0]["campi"][0];
    assert_eq!((t["campo"].as_str(), t["periodo"].as_i64(), t["prima"].clone(), t["dopo"].as_f64()), (Some("target"), Some(1), Value::Null, Some(20.0)), "{c}");
    assert_eq!(fai("GET", format!("/piano/alberi/{albero}/confronto?da={chiuso}&a={r0}"), None).await.0, StatusCode::BAD_REQUEST);
    assert_eq!(alla(0).await.0, StatusCode::BAD_REQUEST);

    // Le revisioni dell'albero, dalla più recente; chi non ha `_piano` non legge.
    let (_, rr) = fai("GET", format!("/piano/alberi/{albero}/revisioni"), None).await;
    let ids: Vec<i64> = rr.as_array().unwrap().iter().map(|r| r["revisione"].as_i64().unwrap()).collect();
    assert!(ids.windows(2).all(|w| w[0] > w[1]) && ids.contains(&spostato) && ids.contains(&revisioni[0].0), "{rr}");
    let anna = b.entra("anna").await;
    assert_eq!(b.chiama("GET", &format!("/piano/alberi/{albero}/stato?alla={r0}"), Some(&anna), None).await.0, StatusCode::FORBIDDEN);

    // R6: la storia del solo nodo operativo, dalla revisione più recente.
    let (stato, st) = fai("GET", format!("/piano/nodi/{o}/storia"), None).await;
    assert_eq!(stato, StatusCode::OK, "{st}");
    let rr = st["revisioni"].as_array().unwrap();
    let ids: Vec<i64> = rr.iter().map(|r| r["revisione"].as_i64().unwrap()).collect();
    assert!(ids.windows(2).all(|w| w[0] > w[1]), "{st}");
    assert!(!ids.contains(&ultima().await), "il nodo nato dopo è un altro: {st}");
    let cambi = |r: i64| {
        rr.iter().find(|x| x["revisione"] == json!(r)).map_or_else(Vec::new, |x| {
            x["cambi"].as_array().unwrap().iter().map(|c| (c["parte"].as_str().unwrap().to_owned(), c["campo"].as_str().unwrap().to_owned(), c["prima"].clone(), c["dopo"].clone())).collect()
        })
    };
    let c = |parte: &str, campo: &str, prima: Value, dopo: Value| (parte.to_owned(), campo.to_owned(), prima, dopo);
    // I titoli e i target dei tre cambi, ciascuno col suo prima.
    let mut titolo_prima = json!("Tempi brevi");
    let mut target_prima = Value::Null;
    for (r, titolo, target) in &revisioni {
        // Il titolo e il target sono due revisioni, una dopo l'altra: `r` è quella del target.
        let tutti: Vec<_> = cambi(r - 1).into_iter().chain(cambi(*r)).collect();
        assert!(tutti.contains(&c("elemento", "titolo", titolo_prima.clone(), json!(titolo))), "{titolo}: {tutti:?}");
        let t = tutti.iter().find(|x| x.0 == "valore" && x.1 == "target").unwrap_or_else(|| panic!("{target}: {tutti:?}"));
        assert_eq!((t.2.as_f64(), t.3.as_f64()), (target_prima.as_f64(), Some(f64::from(*target))));
        titolo_prima = json!(titolo);
        target_prima = json!(target);
    }
    let sp = cambi(spostato);
    let (_, a) = fai("GET", format!("/alberi/{albero}"), None).await;
    let cod = |id: &str| a["nodi"].as_array().unwrap().iter().find(|n| n["id"] == json!(id)).unwrap()["codice"].clone();
    assert!(sp.contains(&c("nodo", "padre", cod(&s1), cod(&s2))), "{sp:?}");
    assert_eq!(cambi(chiuso), vec![c("nodo", "chiuso", json!(false), json!(true))]);
    // Il nodo e l'indicatore nati, coi loro nomi.
    let nati: Vec<_> = rr.iter().flat_map(|x| cambi(x["revisione"].as_i64().unwrap())).filter(|x| x.1 == "nato").collect();
    assert!(nati.contains(&c("nodo", "nato", Value::Null, cod(&o))) && nati.contains(&c("indicatore", "nato", Value::Null, json!("Tempi medi"))), "{nati:?}");
    assert_eq!(fai("GET", format!("/piano/nodi/{}/storia", uuid::Uuid::new_v4()), None).await.0, StatusCode::NOT_FOUND);
    assert_eq!(b.chiama("GET", &format!("/piano/nodi/{o}/storia"), Some(&anna), None).await.0, StatusCode::FORBIDDEN);
}

/// R3b, prove §8.3 e §8.4: la variazione del piano. Chiusa la fase della programmazione, nodi, elementi e target non
/// si scrivono più direttamente; una variazione li cambia insieme, in una revisione col nome e l'atto. Finché è aperta
/// il piano in vigore non cambia; una proposta sbagliata non entra; se all'approvazione una proposta fallisce non ne
/// passa nessuna; respingere vuole il motivo.
#[sqlx::test(migrations = false)]
async fn la_variazione_del_piano(db: PgPool) {
    use chrono::{Duration, Local};
    let (b, admin) = banco_col_piano(db.clone()).await;
    let fai = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, admin) = (&b, &admin);
        async move { b.chiama(metodo, &percorso, Some(admin), corpo).await }
    };
    let oggi = Local::now().date_naive();
    let giorno = |n: i64| (oggi + Duration::days(n)).to_string();
    let es = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let (_, albero) = fai("POST", "/alberi".into(), Some(json!({ "tipo": "piano", "esercizio": es }))).await;
    let albero = albero["id"].as_str().unwrap().to_owned();
    let nodo = |c: &'static str, titolo: &'static str, padre: Option<String>| {
        let (b, admin, albero, es) = (&b, &admin, &albero, &es);
        async move {
            let e = b.crea(admin, c, json!({ "dati": { "titolo": titolo, "esercizio": es } })).await;
            let (stato, n) = b.chiama("POST", &format!("/alberi/{albero}/nodi"), Some(admin), Some(json!({ "elemento": e, "padre": padre }))).await;
            assert_eq!(stato, StatusCode::OK, "{n}");
            (n["id"].as_str().unwrap().to_owned(), e)
        }
    };
    let (s1, _) = nodo("strategici", "Una città semplice", None).await;
    let (o1, eo) = nodo("operativi", "Tempi brevi", Some(s1.clone())).await;
    let (_, ind) = fai("POST", format!("/piano/nodi/{o1}/indicatori"), Some(json!({ "nome": "Tempi medi", "andamento": "decrescente", "periodicita": "annuale" }))).await;
    let io = ind["id"].as_str().unwrap().to_owned();
    assert_eq!(fai("PUT", format!("/piano/indicatori/{io}/valori/1"), Some(json!({ "target": 30 }))).await.0, StatusCode::OK);

    // La programmazione è finita; la fase delle variazioni è aperta.
    let fase = |codice: &str, collezioni: &str, dal: i64, al: i64| json!({ "dati": { "dell_esercizio": es, "codice": codice, "etichetta": codice, "collezioni": collezioni, "dal": giorno(dal), "al": giorno(al) } });
    b.crea(&admin, "fasi_esercizio", fase("programmazione", "_target,_alberi,strategici,operativi,azioni", -30, -1)).await;
    let fase_var = b.crea(&admin, "fasi_esercizio", fase("variazioni", "_variazioni", -1, 10)).await;
    assert_eq!(fai("PUT", format!("/piano/indicatori/{io}/valori/1"), Some(json!({ "target": 25 }))).await.0, StatusCode::CONFLICT, "target diretto");
    assert_eq!(fai("PATCH", format!("/elementi/{eo}"), Some(json!({ "dati": { "titolo": "Diretto" } }))).await.0, StatusCode::CONFLICT, "elemento diretto");
    assert_eq!(fai("POST", format!("/alberi/nodi/{o1}/chiudi"), None).await.0, StatusCode::CONFLICT, "nodo diretto");

    // Una variazione con cinque proposte: una nomina il nodo nato in un'altra, una l'indicatore nato in un'altra.
    let (stato, v1) = fai("POST", format!("/piano/alberi/{albero}/variazioni"), Some(json!({ "nome": "Variazione 1 al piano 2027", "atto": "Delibera di Giunta n. 12/2027" }))).await;
    assert_eq!((stato, v1["numero"].as_i64(), v1["stato"].as_str()), (StatusCode::OK, Some(1), Some("aperta")), "{v1}");
    let v1 = v1["id"].as_str().unwrap().to_owned();
    assert_eq!(fai("POST", format!("/piano/alberi/{albero}/variazioni"), Some(json!({ "nome": "Variazione 1 al piano 2027" }))).await.0, StatusCode::BAD_REQUEST, "nome doppio");
    let proponi = |v: &str, p: Value| fai("POST", format!("/piano/variazioni/{v}/proposte"), Some(p));
    let ultima_proposta = |v: &Value| v["proposte"].as_array().unwrap().last().unwrap()["id"].as_str().unwrap().to_owned();
    let (stato, r) = proponi(&v1, json!({ "tipo": "elemento", "bersaglio": eo, "dati": { "titolo": "Tempi più brevi" } })).await;
    assert_eq!(stato, StatusCode::OK, "{r}");
    let (_, r) = proponi(&v1, json!({ "tipo": "nodo_nuovo", "collezione": "operativi", "padre": s1, "dati": { "titolo": "Più servizi online" } })).await;
    let p_nodo = ultima_proposta(&r);
    let (stato, r) = proponi(&v1, json!({ "tipo": "indicatore_nuovo", "bersaglio": p_nodo, "indicatore": { "nome": "Servizi online", "andamento": "crescente", "periodicita": "annuale" } })).await;
    assert_eq!(stato, StatusCode::OK, "{r}");
    let p_ind = ultima_proposta(&r);
    let (stato, r) = proponi(&v1, json!({ "tipo": "target", "bersaglio": p_ind, "periodo": 1, "target": 12 })).await;
    assert_eq!(stato, StatusCode::OK, "{r}");
    let (_, r) = proponi(&v1, json!({ "tipo": "target", "bersaglio": io, "periodo": 1, "target": 25 })).await;
    assert_eq!(r["proposte"].as_array().unwrap().len(), 5, "{r}");
    // Una proposta sbagliata non entra, e dice quale e perché.
    let (stato, e) = proponi(&v1, json!({ "tipo": "target", "bersaglio": io, "periodo": 3, "target": 1 })).await;
    assert_eq!(stato, StatusCode::BAD_REQUEST, "{e}");
    assert!(e.to_string().contains("proposte[5].periodo"), "{e}");
    assert_eq!(proponi(&v1, json!({ "tipo": "target", "periodo": 1 })).await.0, StatusCode::BAD_REQUEST, "senza bersaglio");

    // §8.4: finché la variazione è aperta il piano in vigore non cambia.
    let (_, e) = fai("GET", format!("/elementi/{eo}"), None).await;
    assert_eq!(e["dati"]["titolo"], json!("Tempi brevi"));
    let (_, piano) = fai("GET", format!("/piano/alberi/{albero}"), None).await;
    assert_eq!((piano.as_array().unwrap().len(), piano[0]["valori"][0]["target"].as_f64()), (1, Some(30.0)), "{piano}");
    let (_, a) = fai("GET", format!("/alberi/{albero}"), None).await;
    assert_eq!(a["nodi"].as_array().unwrap().len(), 2);
    // Respingere vuole il motivo.
    assert_eq!(fai("POST", format!("/piano/variazioni/{v1}/respingi"), Some(json!({}))).await.0, StatusCode::BAD_REQUEST);

    // L'approvazione: tutto in una revisione, col nome e l'atto.
    let (_, rr) = fai("GET", format!("/piano/alberi/{albero}/revisioni"), None).await;
    let prima = rr[0]["revisione"].as_i64().unwrap();
    let (stato, v) = fai("POST", format!("/piano/variazioni/{v1}/approva"), None).await;
    assert_eq!((stato, v["stato"].as_str()), (StatusCode::OK, Some("approvata")), "{v}");
    let revisione = v["revisione"].as_i64().unwrap();
    let (_, r) = fai("GET", "/storia/revisioni?nome=Variazione%201%20al%20piano%202027".into(), None).await;
    assert_eq!((r[0]["revisione"].as_i64(), r[0]["motivo"].as_str(), r[0]["atto"].as_str()), (Some(revisione), Some("variazione"), Some("Delibera di Giunta n. 12/2027")), "{r}");
    let (_, e) = fai("GET", format!("/elementi/{eo}"), None).await;
    assert_eq!(e["dati"]["titolo"], json!("Tempi più brevi"));
    let (_, piano) = fai("GET", format!("/piano/alberi/{albero}"), None).await;
    let target = |p: &Value, nome: &str| p.as_array().unwrap().iter().find(|i| i["nome"] == json!(nome)).unwrap()["valori"][0]["target"].as_f64();
    assert_eq!((target(&piano, "Tempi medi"), target(&piano, "Servizi online")), (Some(25.0), Some(12.0)), "{piano}");
    let (_, c) = fai("GET", format!("/piano/alberi/{albero}/confronto?da={prima}&a={revisione}"), None).await;
    let cambi: Vec<&str> = c["nodi"].as_array().unwrap().iter().map(|n| n["cambio"].as_str().unwrap()).collect();
    assert_eq!((cambi, c["indicatori"].as_array().unwrap().len()), (vec!["cambiato", "nato"], 2), "{c}");
    assert_eq!(proponi(&v1, json!({ "tipo": "target", "bersaglio": io, "periodo": 1, "target": 1 })).await.0, StatusCode::CONFLICT, "approvata non cambia");

    // §8.3: se una proposta fallisce all'approvazione, non ne passa nessuna.
    let (_, v2) = fai("POST", format!("/piano/alberi/{albero}/variazioni"), Some(json!({ "nome": "Variazione 2" }))).await;
    let v2 = v2["id"].as_str().unwrap().to_owned();
    proponi(&v2, json!({ "tipo": "elemento", "bersaglio": eo, "dati": { "titolo": "Tempi ancora più brevi" } })).await;
    let (stato, r) = proponi(&v2, json!({ "tipo": "nodo_nuovo", "collezione": "azioni", "padre": o1, "dati": { "titolo": "Sportello digitale" } })).await;
    assert_eq!(stato, StatusCode::OK, "{r}");
    let (_, v3) = fai("POST", format!("/piano/alberi/{albero}/variazioni"), Some(json!({ "nome": "Variazione 3" }))).await;
    let v3 = v3["id"].as_str().unwrap().to_owned();
    proponi(&v3, json!({ "tipo": "nodo_chiuso", "bersaglio": o1 })).await;
    assert_eq!(fai("POST", format!("/piano/variazioni/{v3}/approva"), None).await.0, StatusCode::OK);
    let (stato, e) = fai("POST", format!("/piano/variazioni/{v2}/approva"), None).await;
    assert_eq!(stato, StatusCode::UNPROCESSABLE_ENTITY, "{e}");
    assert!(e["detail"].as_str().unwrap().starts_with("Proposta 2:"), "{e}");
    let (_, e) = fai("GET", format!("/elementi/{eo}"), None).await;
    assert_eq!(e["dati"]["titolo"], json!("Tempi più brevi"), "la proposta 1 non è passata");
    let (_, v) = fai("GET", format!("/piano/variazioni/{v2}"), None).await;
    assert_eq!(v["stato"], json!("aperta"));
    let (stato, v) = fai("POST", format!("/piano/variazioni/{v2}/respingi"), Some(json!({ "motivo": "L'obiettivo è stato chiuso" }))).await;
    assert_eq!((stato, v["stato"].as_str(), v["motivo"].as_str()), (StatusCode::OK, Some("respinta"), Some("L'obiettivo è stato chiuso")));
    let (_, elenco) = fai("GET", format!("/piano/alberi/{albero}/variazioni"), None).await;
    let numeri: Vec<i64> = elenco.as_array().unwrap().iter().map(|v| v["numero"].as_i64().unwrap()).collect();
    assert_eq!(numeri, vec![3, 2, 1]);

    // Fuori dalla fase delle variazioni non se ne scrivono; chi non ha `_piano` nemmeno.
    assert_eq!(fai("PATCH", format!("/elementi/{fase_var}"), Some(json!({ "dati": { "al": giorno(-1) } }))).await.0, StatusCode::OK);
    assert_eq!(fai("POST", format!("/piano/alberi/{albero}/variazioni"), Some(json!({ "nome": "Variazione 4" }))).await.0, StatusCode::CONFLICT);
    let anna = b.entra("anna").await;
    assert_eq!(b.chiama("POST", &format!("/piano/alberi/{albero}/variazioni"), Some(&anna), Some(json!({ "nome": "Variazione 5" }))).await.0, StatusCode::FORBIDDEN);
}

/// R3c: il raggiungimento (media pesata dalle foglie alla radice, solo i valori validati), il peso dei nodi, le
/// forzature (motivo obbligatorio, validata prende il posto del calcolato anche per il padre, una nuova supera la
/// vecchia, respingere vuole il motivo) e la relazione (il piano a una revisione coi consuntivi di adesso).
#[sqlx::test(migrations = false)]
async fn raggiungimento_forzature_e_relazione(db: PgPool) {
    let (b, admin) = banco_col_piano(db.clone()).await;
    let fai = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, admin) = (&b, &admin);
        async move { b.chiama(metodo, &percorso, Some(admin), corpo).await }
    };
    let es = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let (_, albero) = fai("POST", "/alberi".into(), Some(json!({ "tipo": "piano", "esercizio": es }))).await;
    let albero = albero["id"].as_str().unwrap().to_owned();
    let nodo = |c: &'static str, titolo: &'static str, padre: Option<String>| {
        let (b, admin, albero, es) = (&b, &admin, &albero, &es);
        async move {
            let e = b.crea(admin, c, json!({ "dati": { "titolo": titolo, "esercizio": es } })).await;
            let (_, n) = b.chiama("POST", &format!("/alberi/{albero}/nodi"), Some(admin), Some(json!({ "elemento": e, "padre": padre }))).await;
            n["id"].as_str().unwrap().to_owned()
        }
    };
    let s1 = nodo("strategici", "Una città semplice", None).await;
    let o1 = nodo("operativi", "Tempi brevi", Some(s1.clone())).await;
    let a1 = nodo("azioni", "Sportello digitale", Some(o1.clone())).await;
    let indicatore = |n: String, nome: &'static str| {
        let fai = &fai;
        async move {
            let (_, i) = fai("POST", format!("/piano/nodi/{n}/indicatori"), Some(json!({ "nome": nome, "andamento": "crescente", "periodicita": "annuale" }))).await;
            i["id"].as_str().unwrap().to_owned()
        }
    };
    let io = indicatore(o1.clone(), "Pratiche chiuse").await;
    let ia = indicatore(a1.clone(), "Servizi online").await;
    for i in [&io, &ia] {
        fai("PUT", format!("/piano/indicatori/{i}/valori/1"), Some(json!({ "target": 100 }))).await;
    }
    let (_, rr) = fai("GET", format!("/piano/alberi/{albero}/revisioni"), None).await;
    let coi_target = rr[0]["revisione"].as_i64().unwrap();
    let raggiungimento = || async {
        let (stato, r) = fai("GET", format!("/piano/alberi/{albero}/raggiungimento"), None).await;
        assert_eq!(stato, StatusCode::OK, "{r}");
        r
    };
    let di = |r: &Value, nodo: &str| r["nodi"].as_array().unwrap().iter().find(|n| n["nodo"] == json!(nodo)).unwrap().clone();

    // L'azione (senza validazione) a 80; l'operativo proposto non conta ancora.
    fai("PUT", format!("/piano/indicatori/{ia}/valori/1"), Some(json!({ "target": 100, "consuntivo": 80, "motivazione": "Un servizio in ritardo" }))).await;
    fai("PUT", format!("/piano/indicatori/{io}/valori/1"), Some(json!({ "target": 100, "consuntivo": 50, "motivazione": "Personale ridotto" }))).await;
    fai("POST", format!("/piano/indicatori/{io}/valori/1/proponi"), Some(json!({}))).await;
    let r = raggiungimento().await;
    assert_eq!((di(&r, &a1)["effettivo"].as_f64(), di(&r, &o1)["effettivo"].as_f64(), di(&r, &s1)["effettivo"].as_f64()), (Some(80.0), Some(80.0), Some(80.0)), "{r}");
    // Validato, conta: (50 + 80) / 2. Col peso 3 all'azione: (50 + 80·3) / 4.
    fai("POST", format!("/piano/indicatori/{io}/valori/1/valida"), Some(json!({}))).await;
    assert_eq!(di(&raggiungimento().await, &o1)["effettivo"].as_f64(), Some(65.0));
    assert_eq!(fai("PUT", format!("/piano/nodi/{a1}/peso"), Some(json!({ "peso": 3 }))).await.0, StatusCode::NO_CONTENT);
    assert_eq!(fai("PUT", format!("/piano/nodi/{a1}/peso"), Some(json!({ "peso": -1 }))).await.0, StatusCode::BAD_REQUEST);
    let r = raggiungimento().await;
    assert_eq!((di(&r, &o1)["effettivo"].as_f64(), di(&r, &s1)["effettivo"].as_f64(), di(&r, &a1)["peso"].as_f64()), (Some(72.5), Some(72.5), Some(3.0)), "{r}");

    // Le forzature: il motivo è obbligatorio; proposta non vale; validata sì, anche per il padre.
    let forza = |valore: f64, motivo: Option<&str>| fai("POST", "/piano/forzature".into(), Some(json!({ "nodo": o1, "raggiungimento": valore, "motivo": motivo })));
    assert_eq!(forza(90.0, None).await.0, StatusCode::BAD_REQUEST);
    assert_eq!(forza(120.0, Some("Troppo")).await.0, StatusCode::BAD_REQUEST);
    let (stato, f) = forza(90.0, Some("Il ritardo dipende da un fornitore esterno")).await;
    assert_eq!((stato, f["stato"].as_str()), (StatusCode::OK, Some("proposta")), "{f}");
    let f1 = f["id"].as_str().unwrap().to_owned();
    let r = raggiungimento().await;
    assert_eq!((di(&r, &o1)["effettivo"].as_f64(), di(&r, &o1)["forzatura"]["stato"].as_str()), (Some(72.5), Some("proposta")));
    assert_eq!(fai("POST", format!("/piano/forzature/{f1}/respingi"), Some(json!({}))).await.0, StatusCode::BAD_REQUEST, "senza motivo");
    assert_eq!(fai("POST", format!("/piano/forzature/{f1}/valida"), None).await.0, StatusCode::OK);
    let r = raggiungimento().await;
    assert_eq!((di(&r, &o1)["calcolato"].as_f64(), di(&r, &o1)["effettivo"].as_f64(), di(&r, &s1)["effettivo"].as_f64()), (Some(72.5), Some(90.0), Some(90.0)), "{r}");
    assert_eq!(fai("POST", format!("/piano/forzature/{f1}/valida"), None).await.0, StatusCode::CONFLICT);
    // Una nuova validata supera la vecchia; una respinta tiene il suo motivo.
    let (_, f) = forza(95.0, Some("Rivisto col fornitore")).await;
    fai("POST", format!("/piano/forzature/{}/valida", f["id"].as_str().unwrap()), None).await;
    let (_, f) = forza(99.0, Some("Ancora")).await;
    let (_, f) = fai("POST", format!("/piano/forzature/{}/respingi", f["id"].as_str().unwrap()), Some(json!({ "motivo": "Non documentato" }))).await;
    assert_eq!((f["stato"].as_str(), f["rifiuto"].as_str()), (Some("respinta"), Some("Non documentato")));
    let (_, tutte) = fai("GET", format!("/piano/alberi/{albero}/forzature"), None).await;
    let stati: Vec<&str> = tutte.as_array().unwrap().iter().map(|f| f["stato"].as_str().unwrap()).collect();
    assert_eq!(stati, vec!["respinta", "validata", "superata"], "{tutte}");
    assert_eq!(di(&raggiungimento().await, &o1)["effettivo"].as_f64(), Some(95.0));

    // La relazione: il piano alla revisione dei target, coi consuntivi di adesso.
    let (stato, rel) = fai("GET", format!("/piano/alberi/{albero}/relazione?alla={coi_target}"), None).await;
    assert_eq!(stato, StatusCode::OK, "{rel}");
    let v = &rel["piano"]["indicatori"][0]["valori"][0];
    assert_eq!((rel["piano"]["revisione"].as_i64(), v["target"].as_f64(), v["consuntivo"].as_f64(), v["stato"].as_str()), (Some(coi_target), Some(100.0), Some(50.0), Some("validato")), "{rel}");
    assert_eq!(di(&rel["raggiungimento"], &s1)["effettivo"].as_f64(), Some(95.0), "{rel}");
    let (_, rel) = fai("GET", format!("/piano/alberi/{albero}/relazione"), None).await;
    let (_, rr) = fai("GET", format!("/piano/alberi/{albero}/revisioni"), None).await;
    assert!(rel["piano"]["revisione"].as_i64() >= rr[0]["revisione"].as_i64(), "l'esercizio non è finito: l'ultima");
}

/// R4: i due pacchetti d'esempio si installano su un database vuoto, coi loro moduli, alberi, ruoli, calendario, ente
/// e lingue; al secondo avvio non cambia niente. Il giro end-to-end di ciascuno sta in `esempi/<nome>/prove/` e si
/// lancia con `make prove-esempi`.
async fn installa_il_pacchetto(db: PgPool, nome: &str, alberi: &[&str], ruolo: &str, lingue: Value) -> Banco {
    let radice = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../esempi");
    let mut b = Banco::nuovo(db, &VUOTO).await;
    let admin = b.entra("admin").await;
    ordito_dati::moduli::allinea(&b.stato, vec![ordito_ente::pacchetto().unwrap()]).await.unwrap();
    let p = crate::pacchetto::leggi(&radice.join(nome)).unwrap();
    crate::pacchetto::allinea(&b.stato, &p).await.unwrap_or_else(|e| panic!("{nome}: {e:?}"));
    b.app = crate::app(crate::con_le_regole(b.stato.clone()));
    let (_, tipi) = b.chiama("GET", "/alberi/tipi", Some(&admin), None).await;
    let nomi: Vec<&str> = tipi.as_array().unwrap().iter().map(|t| t["nome"].as_str().unwrap()).collect();
    assert_eq!(nomi, alberi.to_vec(), "{nome}");
    let (_, ruoli) = b.chiama("GET", "/ruoli", Some(&admin), None).await;
    assert!(ruoli.to_string().contains(&format!("\"{ruolo}\"")), "{nome}: {ruoli}");
    let (_, ente) = b.chiama("GET", "/collezioni/ente/elementi", Some(&admin), None).await;
    assert_eq!(ente["righe"].as_array().unwrap().len(), 1, "{nome}: {ente}");
    let (_, sdg) = b.chiama("GET", "/collezioni/sdg/elementi?dimensione=50", Some(&admin), None).await;
    assert_eq!(sdg["righe"].as_array().unwrap().len(), 17, "{nome}");
    let (_, fasi) = b.chiama("GET", "/collezioni/fasi_tipo/elementi?dimensione=50", Some(&admin), None).await;
    let programmazione = fasi["righe"].as_array().unwrap().iter().find(|f| f["dati"]["codice"] == json!("programmazione")).unwrap().clone();
    assert!(programmazione["dati"]["collezioni"].as_str().unwrap().contains("_target"), "{nome}: le fasi dell'ente aggiornate: {programmazione}");
    assert!(fasi["righe"].as_array().unwrap().iter().any(|f| f["dati"]["codice"] == json!("variazioni")), "{nome}");
    // R7: i modelli di scheda della valutazione, e la fase che la apre.
    let (_, schede) = b.chiama("GET", "/valutazione/modelli", Some(&admin), None).await;
    assert_eq!(schede.as_array().map(Vec::len), Some(1), "{nome}: {schede}");
    assert!(fasi["righe"].as_array().unwrap().iter().any(|f| f["dati"]["collezioni"] == json!("_valutazione")), "{nome}");
    // R8: la matrice dei rischi.
    let (stato, m) = b.chiama("GET", "/rischi/matrice", Some(&admin), None).await;
    assert_eq!((stato, m["probabilita"].as_array().map(Vec::len), m["soglie"].as_array().map(Vec::len)), (StatusCode::OK, Some(5), Some(4)), "{nome}: {m}");
    // R9: il catalogo delle emissioni, con le fonti dei tre scope.
    let (stato, c) = b.chiama("GET", "/emissioni/catalogo", Some(&admin), None).await;
    let scope: std::collections::BTreeSet<u64> = c["fonti"].as_array().unwrap().iter().map(|f| f["scope"].as_u64().unwrap()).collect();
    assert_eq!((stato, scope.into_iter().collect::<Vec<_>>()), (StatusCode::OK, vec![1, 2, 3]), "{nome}: {c}");
    // R10: il catalogo degli standard.
    let (stato, c) = b.chiama("GET", "/standard/catalogo", Some(&admin), None).await;
    assert!(stato == StatusCode::OK && !c["standard"].as_array().unwrap().is_empty(), "{nome}: {c}");
    let (_, m) = b.chiama("GET", "/modello", Some(&admin), None).await;
    assert_eq!(m["lingue"].as_array().cloned().unwrap_or_default(), lingue.as_array().unwrap().clone(), "{nome}");
    // Un secondo avvio non cambia niente: né un ente in più, né una revisione nuova.
    let (_, prima) = b.chiama("GET", "/storia/revisioni?dimensione=1", Some(&admin), None).await;
    crate::pacchetto::allinea(&b.stato, &p).await.unwrap();
    let (_, dopo) = b.chiama("GET", "/storia/revisioni?dimensione=1", Some(&admin), None).await;
    assert_eq!(prima, dopo, "{nome}");
    let (_, ente) = b.chiama("GET", "/collezioni/ente/elementi", Some(&admin), None).await;
    assert_eq!(ente["righe"].as_array().unwrap().len(), 1);
    b
}

#[sqlx::test(migrations = false)]
async fn il_pacchetto_del_comune_si_installa(db: PgPool) {
    installa_il_pacchetto(db, "comune-esempio", &["organigramma", "piano"], "segretario", json!([])).await;
}

#[sqlx::test(migrations = false)]
async fn il_pacchetto_dell_azienda_si_installa(db: PgPool) {
    let b = installa_il_pacchetto(db, "azienda-esempio", &["organigramma", "sostenibilita"], "sostenibilita", json!(["it", "en"])).await;
    let admin = b.entra("admin").await;
    let (_, m) = b.chiama("GET", "/modello?lingua=en", Some(&admin), None).await;
    let c = m["collezioni"].as_array().unwrap().iter().find(|c| c["nome"] == json!("obiettivi")).unwrap();
    assert_eq!(c["etichetta"], json!("Sustainability goals"), "{}", m["traduzioni"]);
    let (_, matrice) = b.chiama("GET", "/rischi/matrice?lingua=en", Some(&admin), None).await;
    assert_eq!((matrice["soglie"][3]["etichetta"].as_str(), matrice["categorie"][2]["etichetta"].as_str()), (Some("Critical"), Some("Supply chain")), "{matrice}");
    let (_, schede) = b.chiama("GET", "/valutazione/modelli?lingua=en", Some(&admin), None).await;
    assert_eq!((schede[0]["etichetta"].as_str(), schede[0]["parti"][1]["voci"][0]["etichetta"].as_str()), (Some("Managers' appraisal form"), Some("Results orientation")), "{schede}");
    // R6: le etichette del modulo dell'ente, che si allinea prima delle lingue, in inglese anche loro.
    let c = m["collezioni"].as_array().unwrap().iter().find(|c| c["nome"] == json!("esercizi")).unwrap();
    assert_eq!((c["etichetta"].as_str(), c["singolare"].as_str()), (Some("Years"), Some("Year")), "{}", m["traduzioni"]);

    // R6: i tipi d'albero e i titoli dei nodi nella lingua chiesta; senza, nella principale.
    let etichetta = |tipi: &Value, nome: &str| tipi.as_array().unwrap().iter().find(|t| t["nome"] == json!(nome)).unwrap()["etichetta"].clone();
    let (_, tipi) = b.chiama("GET", "/alberi/tipi?lingua=en", Some(&admin), None).await;
    assert_eq!(etichetta(&tipi, "sostenibilita"), json!("Sustainability plan"), "{tipi}");
    let (_, tipi) = b.chiama("GET", "/alberi/tipi", Some(&admin), None).await;
    assert_eq!(etichetta(&tipi, "sostenibilita"), json!("Piano di sostenibilità"), "{tipi}");
    assert_eq!(b.chiama("GET", "/alberi/tipi?lingua=fr", Some(&admin), None).await.0, StatusCode::BAD_REQUEST);
    let es = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2031 } })).await;
    let (stato, albero) = b.chiama("POST", "/alberi", Some(&admin), Some(json!({ "tipo": "organigramma", "esercizio": es }))).await;
    assert_eq!(stato, StatusCode::OK, "{albero}");
    let albero = albero["id"].as_str().unwrap().to_owned();
    let direzione = b.crea(&admin, "direzioni", json!({ "dati": { "titolo": "Direzione tecnica", "esercizio": es } })).await;
    let (stato, e) = b.chiama("PATCH", &format!("/elementi/{direzione}?lingua=en"), Some(&admin), Some(json!({ "dati": { "titolo": "Technical department" } }))).await;
    assert_eq!(stato, StatusCode::OK, "{e}");
    let senza = b.crea(&admin, "direzioni", json!({ "dati": { "titolo": "Direzione acquisti", "esercizio": es } })).await;
    for e in [&direzione, &senza] {
        let (stato, n) = b.chiama("POST", &format!("/alberi/{albero}/nodi"), Some(&admin), Some(json!({ "elemento": e }))).await;
        assert_eq!(stato, StatusCode::OK, "{n}");
    }
    let titoli = |a: &Value| a["nodi"].as_array().unwrap().iter().map(|n| n["titolo"].as_str().unwrap().to_owned()).collect::<Vec<_>>();
    let (stato, a) = b.chiama("GET", &format!("/alberi/{albero}?lingua=en"), Some(&admin), None).await;
    assert_eq!(stato, StatusCode::OK, "{a}");
    assert_eq!(titoli(&a), ["Technical department", "Direzione acquisti"], "dove manca la traduzione, la principale: {a}");
    let (_, a) = b.chiama("GET", &format!("/alberi/{albero}"), Some(&admin), None).await;
    assert_eq!(titoli(&a), ["Direzione tecnica", "Direzione acquisti"]);
    assert_eq!(b.chiama("GET", &format!("/alberi/{albero}?lingua=fr"), Some(&admin), None).await.0, StatusCode::BAD_REQUEST);
}

/// R7: la valutazione individuale. Il modello di scheda; la scheda di una persona col suo valutatore; gli obiettivi
/// (nodi con indicatori dell'esercizio) e i loro pesi in bozza; i punteggi delle voci sulla scala; la valutazione che
/// fissa raggiungimenti e punteggio; riapri col motivo; la presa visione del valutato; chi vede che cosa; il
/// calendario; una persona con schede non si elimina.
#[sqlx::test(migrations = false)]
async fn la_valutazione_individuale(db: PgPool) {
    let (b, admin) = banco_col_piano(db.clone()).await;
    let fai = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, admin) = (&b, &admin);
        async move { b.chiama(metodo, &percorso, Some(admin), corpo).await }
    };
    let (stato, e) = fai("PUT", "/valutazione/modelli/dirigenti".into(), Some(ordito_valutazione::modello_di_prova())).await;
    assert_eq!(stato, StatusCode::OK, "{e}");
    let mut sbagliato = ordito_valutazione::modello_di_prova();
    sbagliato["parti"][0]["peso"] = json!(70);
    assert_eq!(fai("PUT", "/valutazione/modelli/dirigenti".into(), Some(sbagliato)).await.0, StatusCode::BAD_REQUEST, "i pesi fanno 110");

    // Il piano del 2027: uno strategico (senza indicatori) con due azioni, ciascuna col suo indicatore.
    let es27 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let es28 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2028 } })).await;
    let albero = |es: String| {
        let fai = &fai;
        async move { fai("POST", "/alberi".into(), Some(json!({ "tipo": "piano", "esercizio": es }))).await.1["id"].as_str().unwrap().to_owned() }
    };
    let (piano, piano28) = (albero(es27.clone()).await, albero(es28.clone()).await);
    let nodo = |piano: String, es: String, c: &'static str, titolo: &'static str, padre: Option<String>| {
        let (b, admin, fai) = (&b, &admin, &fai);
        async move {
            let e = b.crea(admin, c, json!({ "dati": { "titolo": titolo, "esercizio": es } })).await;
            let (stato, n) = fai("POST", format!("/alberi/{piano}/nodi"), Some(json!({ "elemento": e, "padre": padre }))).await;
            assert_eq!(stato, StatusCode::OK, "{n}");
            n["id"].as_str().unwrap().to_owned()
        }
    };
    let s = nodo(piano.clone(), es27.clone(), "strategici", "Servizi più vicini", None).await;
    let a1 = nodo(piano.clone(), es27.clone(), "azioni", "Sportello unico", Some(s.clone())).await;
    let a2 = nodo(piano.clone(), es27.clone(), "azioni", "Pratiche in linea", Some(s.clone())).await;
    let altrove = nodo(piano28.clone(), es28.clone(), "azioni", "L'anno dopo", None).await;
    let mut indicatori = Vec::new();
    for n in [&a1, &a2] {
        let (stato, i) = fai("POST", format!("/piano/nodi/{n}/indicatori"), Some(json!({ "nome": "Pratiche chiuse", "andamento": "crescente", "periodicita": "annuale" }))).await;
        assert_eq!(stato, StatusCode::OK, "{i}");
        indicatori.push(i["id"].as_str().unwrap().to_owned());
    }

    // Le persone: Anna valuta Mario; Bruno è un'altra persona, valutata da Mario.
    let utente = |nome: &'static str| {
        let b = &b;
        async move { b.chiama("GET", "/accesso/chi", Some(&b.entra(nome).await), None).await.1["id"].clone() }
    };
    let pa = b.crea(&admin, "persone", json!({ "dati": { "cognome": "Neri", "nome": "Anna", "utente": utente("anna").await } })).await;
    let pb = b.crea(&admin, "persone", json!({ "dati": { "cognome": "Bianchi", "nome": "Bruno", "utente": utente("bruno").await } })).await;
    let mario = b.crea(&admin, "persone", json!({ "dati": { "cognome": "Rossi", "nome": "Mario" } })).await;
    let anna = b.entra("anna").await;
    let bruno = b.entra("bruno").await;
    let come = |token: &str, metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, token) = (&b, token.to_owned());
        async move { b.chiama(metodo, &percorso, Some(&token), corpo).await }
    };

    let nuova = |persona: &str, valutatore: &str| json!({ "modello": "dirigenti", "esercizio": es27, "persona": persona, "valutatore": valutatore });
    assert_eq!(come(&anna, "POST", "/valutazione/schede".into(), Some(nuova(&mario, &pa))).await.0, StatusCode::FORBIDDEN, "Anna non crea schede");
    let (stato, sm) = fai("POST", "/valutazione/schede".into(), Some(nuova(&mario, &pa))).await;
    assert_eq!(stato, StatusCode::OK, "{sm}");
    assert_eq!((sm["stato"].as_str(), sm["persona"]["nome"].as_str(), sm["valutatore"]["nome"].as_str()), (Some("bozza"), Some("Rossi Mario"), Some("Neri Anna")));
    assert_eq!(fai("POST", "/valutazione/schede".into(), Some(nuova(&mario, &pa))).await.0, StatusCode::UNPROCESSABLE_ENTITY, "una sola");
    assert_eq!(fai("POST", "/valutazione/schede".into(), Some(nuova(&mario, &mario))).await.0, StatusCode::BAD_REQUEST, "non si valuta da sé");
    let sm = sm["id"].as_str().unwrap().to_owned();
    let (_, sb) = fai("POST", "/valutazione/schede".into(), Some(nuova(&pb, &mario))).await;
    let sb = sb["id"].as_str().unwrap().to_owned();

    // Chi vede che cosa: Anna solo la scheda che valuta.
    let (_, elenco) = come(&anna, "GET", format!("/valutazione/schede?esercizio={es27}"), None).await;
    assert_eq!(elenco.as_array().unwrap().iter().map(|s| s["id"].as_str().unwrap()).collect::<Vec<_>>(), vec![sm.as_str()], "{elenco}");
    assert_eq!(come(&anna, "GET", format!("/valutazione/schede/{sb}"), None).await.0, StatusCode::FORBIDDEN);

    // Gli obiettivi, in bozza, dal valutatore: nodi con indicatori dell'esercizio della scheda.
    let obiettivi = |oo: Value| come(&anna, "PUT", format!("/valutazione/schede/{sm}/obiettivi"), Some(oo));
    assert_eq!(obiettivi(json!([{ "nodo": s, "peso": 1 }])).await.0, StatusCode::UNPROCESSABLE_ENTITY, "lo strategico non porta indicatori");
    assert_eq!(obiettivi(json!([{ "nodo": altrove, "peso": 1 }])).await.0, StatusCode::UNPROCESSABLE_ENTITY, "un altro esercizio");
    assert_eq!(obiettivi(json!([{ "nodo": a1, "peso": 0 }])).await.0, StatusCode::BAD_REQUEST, "il peso");
    let (stato, sc) = obiettivi(json!([{ "nodo": a1, "peso": 1 }, { "nodo": a2, "peso": 3 }])).await;
    assert_eq!(stato, StatusCode::OK, "{sc}");
    assert_eq!((sc["obiettivi"][0]["titolo"].as_str(), sc["puoi"]["assegna"].as_bool(), sc["puoi"]["chiudi"].as_bool()), (Some("Sportello unico"), Some(true), Some(false)), "{sc}");
    let transita = |token: &str, azione: &'static str, corpo: Value| come(token, "POST", format!("/valutazione/schede/{sm}/{azione}"), Some(corpo));
    assert_eq!(transita(&anna, "valuta", json!({})).await.0, StatusCode::UNPROCESSABLE_ENTITY, "prima si assegna");
    let (stato, sc) = transita(&anna, "assegna", json!({})).await;
    assert_eq!((stato, sc["stato"].as_str()), (StatusCode::OK, Some("assegnata")), "{sc}");
    assert_eq!(obiettivi(json!([])).await.0, StatusCode::UNPROCESSABLE_ENTITY, "assegnata, gli obiettivi non cambiano");

    // I punteggi delle voci, sulla scala da 1 a 5; Bruno non è il valutatore.
    let voci = |token: &str, vv: Value| come(token, "PUT", format!("/valutazione/schede/{sm}/voci"), Some(vv));
    assert_eq!(voci(&anna, json!([{ "codice": "C1", "punteggio": 6 }])).await.0, StatusCode::BAD_REQUEST);
    assert_eq!(voci(&anna, json!([{ "codice": "C9", "punteggio": 3 }])).await.0, StatusCode::BAD_REQUEST);
    assert_eq!(voci(&bruno, json!([{ "codice": "C1", "punteggio": 3 }])).await.0, StatusCode::FORBIDDEN);
    let (stato, sc) = voci(&anna, json!([{ "codice": "C1", "punteggio": 5 }, { "codice": "C2", "punteggio": 3, "nota": "Da curare" }])).await;
    assert_eq!(stato, StatusCode::OK, "{sc}");
    assert_eq!((sc["parti"][1]["punteggio"].as_f64(), sc["punteggio"].clone(), sc["provvisorio"].as_bool()), (Some(75.0), Value::Null, Some(true)), "senza consuntivi: {sc}");

    // La valutazione vuole il raggiungimento di ogni obiettivo.
    let (stato, e) = transita(&anna, "valuta", json!({})).await;
    assert!(stato == StatusCode::UNPROCESSABLE_ENTITY && e["detail"].as_str().unwrap().contains("non ha ancora un raggiungimento"), "{e}");
    let consuntivo = |i: String, c: f64| fai("PUT", format!("/piano/indicatori/{i}/valori/1"), Some(json!({ "target": 100, "consuntivo": c, "motivazione": "Personale ridotto" })));
    assert_eq!(consuntivo(indicatori[0].clone(), 80.0).await.0, StatusCode::OK);
    assert_eq!(consuntivo(indicatori[1].clone(), 100.0).await.0, StatusCode::OK);
    // Obiettivi (80·1 + 100·3) / 4 = 95; comportamenti (100 + 50) / 2 = 75; totale 0,6·95 + 0,4·75 = 87.
    let (stato, sc) = transita(&anna, "valuta", json!({ "nota": "Un buon anno" })).await;
    assert_eq!(stato, StatusCode::OK, "{sc}");
    assert_eq!((sc["stato"].as_str(), sc["punteggio"].as_f64(), sc["provvisorio"].as_bool(), sc["nota"].as_str()), (Some("valutata"), Some(87.0), Some(false), Some("Un buon anno")), "{sc}");
    // Il raggiungimento è fissato: un consuntivo cambiato dopo non tocca la scheda.
    assert_eq!(consuntivo(indicatori[0].clone(), 40.0).await.0, StatusCode::OK);
    let (_, sc) = come(&anna, "GET", format!("/valutazione/schede/{sm}"), None).await;
    assert_eq!((sc["obiettivi"][0]["raggiungimento"].as_f64(), sc["punteggio"].as_f64()), (Some(80.0), Some(87.0)), "{sc}");

    // Riaprire vuole il motivo; riaperta, il conto torna provvisorio coi raggiungimenti di adesso.
    assert_eq!(transita(&anna, "chiudi", json!({})).await.0, StatusCode::FORBIDDEN, "la presa visione è del valutato");
    assert_eq!(transita(&anna, "riapri", json!({ "motivo": " " })).await.0, StatusCode::BAD_REQUEST);
    let (stato, sc) = transita(&anna, "riapri", json!({ "motivo": "Consuntivo corretto" })).await;
    assert_eq!(stato, StatusCode::OK, "{sc}");
    assert_eq!((sc["stato"].as_str(), sc["obiettivi"][0]["raggiungimento"].as_f64(), sc["motivo"].as_str()), (Some("assegnata"), Some(40.0), Some("Consuntivo corretto")), "{sc}");
    let (_, sc) = transita(&anna, "valuta", json!({})).await;
    // (40 + 300) / 4 = 85; 0,6·85 + 0,4·75 = 81.
    assert_eq!(sc["punteggio"].as_f64(), Some(81.0), "{sc}");

    // La presa visione del valutato (qui l'amministratore per Mario, che non ha un utente), col commento.
    let (stato, sc) = transita(&admin, "chiudi", json!({ "commento": "Visto" })).await;
    assert_eq!((stato, sc["stato"].as_str(), sc["commento"].as_str()), (StatusCode::OK, Some("chiusa"), Some("Visto")), "{sc}");
    assert_eq!(transita(&admin, "riapri", json!({ "motivo": "Tardi" })).await.0, StatusCode::UNPROCESSABLE_ENTITY, "chiusa resta chiusa");

    // Il calendario: una fase dell'esercizio che apre `_valutazione`, già finita, ferma le scritture.
    b.crea(&admin, "fasi_esercizio", json!({ "dati": { "dell_esercizio": es27, "codice": "valutazione", "etichetta": "Valutazione",
        "dal": "2020-01-01", "al": "2020-12-31", "collezioni": "_valutazione" } })).await;
    let (stato, e) = fai("PUT", format!("/valutazione/schede/{sb}/obiettivi"), Some(json!([{ "nodo": a1, "peso": 1 }]))).await;
    assert_eq!(stato, StatusCode::CONFLICT, "{e}");

    // Una persona con schede non si elimina; la storia della scheda c'è.
    assert_eq!(fai("DELETE", format!("/elementi/{mario}"), None).await.0, StatusCode::CONFLICT);
    let righe: i64 = sqlx::query_scalar("select count(*) from base.storia where risorsa = 'scheda' and chiave = $1").bind(&sm).fetch_one(&db).await.unwrap();
    assert!(righe >= 8, "una riga per scrittura: {righe}");
}

/// R8: il registro dei rischi. La matrice; il rischio su un nodo aperto col codice per esercizio; la valutazione
/// inerente e i riesami; le misure con la scadenza; il responsabile del rischio che lo gestisce senza il ruolo, quello
/// di una misura che ne cambia solo lo stato; chi vede che cosa; la mappa; chiudi e riapri col motivo; la matrice che
/// non si accorcia sotto i rischi; il calendario; le persone citate che non si eliminano.
#[sqlx::test(migrations = false)]
async fn il_registro_dei_rischi(db: PgPool) {
    let (b, admin) = banco_col_piano(db.clone()).await;
    let fai = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, admin) = (&b, &admin);
        async move { b.chiama(metodo, &percorso, Some(admin), corpo).await }
    };
    assert_eq!(fai("GET", "/rischi/matrice".into(), None).await.0, StatusCode::UNPROCESSABLE_ENTITY, "senza matrice");
    let (stato, e) = fai("PUT", "/rischi/matrice".into(), Some(ordito_rischi::matrice_di_prova())).await;
    assert_eq!(stato, StatusCode::OK, "{e}");

    let es27 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let (_, piano) = fai("POST", "/alberi".into(), Some(json!({ "tipo": "piano", "esercizio": es27 }))).await;
    let piano = piano["id"].as_str().unwrap().to_owned();
    let nodo = |c: &'static str, titolo: &'static str| {
        let (b, admin, fai, piano, es27) = (&b, &admin, &fai, &piano, &es27);
        async move {
            let e = b.crea(admin, c, json!({ "dati": { "titolo": titolo, "esercizio": es27 } })).await;
            fai("POST", format!("/alberi/{piano}/nodi"), Some(json!({ "elemento": e }))).await.1["id"].as_str().unwrap().to_owned()
        }
    };
    let (s, a1, chiuso) = (nodo("strategici", "Servizi più vicini").await, nodo("azioni", "Sportello unico").await, nodo("azioni", "Vecchia azione").await);
    fai("POST", format!("/alberi/nodi/{chiuso}/chiudi"), None).await;

    let utente = |nome: &'static str| {
        let b = &b;
        async move { b.chiama("GET", "/accesso/chi", Some(&b.entra(nome).await), None).await.1["id"].clone() }
    };
    let pa = b.crea(&admin, "persone", json!({ "dati": { "cognome": "Neri", "nome": "Anna", "utente": utente("anna").await } })).await;
    let mario = b.crea(&admin, "persone", json!({ "dati": { "cognome": "Rossi", "nome": "Mario" } })).await;
    let anna = b.entra("anna").await;
    let come = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, anna) = (&b, &anna);
        async move { b.chiama(metodo, &percorso, Some(anna), corpo).await }
    };

    // I rischi: il codice per esercizio, i valori sulla matrice, i nodi aperti.
    let nuovo = |nodo: &str, p: i32, i: i32, responsabile: &str| json!({ "nodo": nodo, "titolo": "Ritardi nei pagamenti", "categoria": "OPE", "probabilita": p, "impatto": i, "responsabile": responsabile });
    assert_eq!(come("POST", "/rischi".into(), Some(nuovo(&a1, 3, 3, &pa))).await.0, StatusCode::FORBIDDEN, "Anna non crea rischi");
    let (stato, r1) = fai("POST", "/rischi".into(), Some(nuovo(&a1, 3, 3, &pa))).await;
    assert_eq!(stato, StatusCode::OK, "{r1}");
    assert_eq!((r1["codice"].as_str(), r1["inerente"]["livello"].as_str(), r1["nodo"]["titolo"].as_str()), (Some("R-001"), Some("alto"), Some("Sportello unico")), "{r1}");
    let r1 = r1["id"].as_str().unwrap().to_owned();
    let (_, r2) = fai("POST", "/rischi".into(), Some(nuovo(&s, 2, 2, &mario))).await;
    assert_eq!(r2["codice"].as_str(), Some("R-002"));
    let r2 = r2["id"].as_str().unwrap().to_owned();
    assert_eq!(fai("POST", "/rischi".into(), Some(nuovo(&a1, 4, 1, &pa))).await.0, StatusCode::BAD_REQUEST, "la probabilità va da 1 a 3");
    let mut x = nuovo(&a1, 1, 1, &pa);
    x["categoria"] = json!("XXX");
    assert_eq!(fai("POST", "/rischi".into(), Some(x)).await.0, StatusCode::BAD_REQUEST, "la categoria");
    assert_eq!(fai("POST", "/rischi".into(), Some(nuovo(&chiuso, 1, 1, &pa))).await.0, StatusCode::UNPROCESSABLE_ENTITY, "il nodo chiuso");

    // Il responsabile gestisce il suo rischio senza il ruolo: lo cambia, lo riesamina, ci mette le misure.
    let (stato, x) = come("PATCH", format!("/rischi/{r1}"), Some(json!({ "titolo": "Ritardi nei pagamenti ai fornitori" }))).await;
    assert_eq!((stato, x["titolo"].as_str(), x["puoi"]["riesame"].as_bool()), (StatusCode::OK, Some("Ritardi nei pagamenti ai fornitori"), Some(true)), "{x}");
    let (stato, x) = come("POST", format!("/rischi/{r1}/riesame"), Some(json!({ "probabilita": 1, "impatto": 2, "nota": "Pagamenti automatici attivati" }))).await;
    assert_eq!(stato, StatusCode::OK, "{x}");
    assert_eq!((x["residuo"]["livello"].as_str(), x["inerente"]["livello"].as_str(), x["riesami"].as_array().map(Vec::len)), (Some("basso"), Some("alto"), Some(1)), "{x}");
    assert_eq!(come("POST", format!("/rischi/{r2}/riesame"), Some(json!({ "probabilita": 1, "impatto": 1 }))).await.0, StatusCode::FORBIDDEN, "il rischio di Mario");
    assert_eq!(come("GET", format!("/rischi/{r2}"), None).await.0, StatusCode::FORBIDDEN);

    // Le misure: una scaduta su R-001; su R-002 una di cui Anna è responsabile, che le fa vedere il rischio.
    let (stato, x) = come("POST", format!("/rischi/{r1}/misure"), Some(json!({ "descrizione": "Scadenzario condiviso", "scadenza": "2020-01-31" }))).await;
    assert_eq!(stato, StatusCode::OK, "{x}");
    assert_eq!(x["misure"][0]["scaduta"], json!(true), "{x}");
    assert_eq!(fai("POST", format!("/rischi/{r1}/misure"), Some(json!({ "descrizione": "Altro", "scadenza": "31/01/2020" }))).await.0, StatusCode::BAD_REQUEST);
    let (_, x) = fai("POST", format!("/rischi/{r2}/misure"), Some(json!({ "descrizione": "Formazione degli sportellisti", "responsabile": pa }))).await;
    let m2 = x["misure"][0]["id"].as_str().unwrap_or_else(|| panic!("{x}")).to_owned();
    let (_, elenco) = come("GET", format!("/rischi?esercizio={es27}"), None).await;
    assert_eq!(elenco.as_array().unwrap().iter().map(|r| r["codice"].as_str().unwrap()).collect::<Vec<_>>(), vec!["R-001", "R-002"], "{elenco}");
    let (stato, x) = come("GET", format!("/rischi/{r2}"), None).await;
    assert_eq!((stato, x["puoi"]["riesame"].as_bool(), x["misure"][0]["puoiAggiornare"].as_bool()), (StatusCode::OK, Some(false), Some(true)), "{x}");
    assert_eq!(come("PATCH", format!("/rischi/misure/{m2}"), Some(json!({ "descrizione": "Altro" }))).await.0, StatusCode::FORBIDDEN, "solo lo stato");
    let (stato, x) = come("PATCH", format!("/rischi/misure/{m2}"), Some(json!({ "stato": "fatta" }))).await;
    assert_eq!((stato, x["misure"][0]["stato"].as_str(), x["misure"][0]["fattaIl"].is_string()), (StatusCode::OK, Some("fatta"), true), "{x}");

    // L'elenco di chi legge tutto, coi conti delle misure; la mappa.
    let (_, elenco) = fai("GET", format!("/rischi?esercizio={es27}"), None).await;
    assert_eq!((elenco[0]["misureAperte"].as_i64(), elenco[0]["misureScadute"].as_i64(), elenco[1]["misureAperte"].as_i64()), (Some(1), Some(1), Some(0)), "{elenco}");
    let (stato, mp) = fai("GET", format!("/rischi/mappa?esercizio={es27}"), None).await;
    assert_eq!(stato, StatusCode::OK, "{mp}");
    let livelli: Vec<(String, i64, i64)> = mp["livelli"].as_array().unwrap().iter().map(|l| (l["livello"].as_str().unwrap().to_owned(), l["inerenti"].as_i64().unwrap(), l["attuali"].as_i64().unwrap())).collect();
    assert_eq!(livelli, vec![("basso".into(), 0, 1), ("medio".into(), 1, 1), ("alto".into(), 1, 0)], "R-001 da alto a basso, R-002 medio: {mp}");
    assert_eq!((mp["aperti"].as_i64(), mp["misureScadute"].as_i64(), mp["celle"].as_array().map(Vec::len)), (Some(2), Some(1), Some(9)));
    assert_eq!(come("GET", format!("/rischi/mappa?esercizio={es27}"), None).await.0, StatusCode::FORBIDDEN);

    // Chiudi e riapri col motivo; chiuso, non si riesamina e le misure non cambiano.
    assert_eq!(fai("POST", format!("/rischi/{r2}/chiudi"), Some(json!({}))).await.0, StatusCode::BAD_REQUEST);
    let (stato, x) = fai("POST", format!("/rischi/{r2}/chiudi"), Some(json!({ "motivo": "Lo sportello è stato riorganizzato" }))).await;
    assert_eq!((stato, x["stato"].as_str()), (StatusCode::OK, Some("chiuso")), "{x}");
    assert_eq!(fai("POST", format!("/rischi/{r2}/riesame"), Some(json!({ "probabilita": 1, "impatto": 1 }))).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(come("PATCH", format!("/rischi/misure/{m2}"), Some(json!({ "stato": "in_corso" }))).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(fai("GET", format!("/rischi/mappa?esercizio={es27}"), None).await.1["chiusi"].as_i64(), Some(1));
    let (stato, x) = fai("POST", format!("/rischi/{r2}/riapri"), Some(json!({ "motivo": "Il problema è tornato" }))).await;
    assert_eq!((stato, x["stato"].as_str(), x["motivo"].as_str()), (StatusCode::OK, Some("aperto"), Some("Il problema è tornato")));

    // La matrice non si accorcia sotto i rischi e non perde una categoria usata.
    let mut corta = ordito_rischi::matrice_di_prova();
    corta["probabilita"].as_array_mut().unwrap().pop();
    corta["soglie"][2]["da"] = json!(5);
    assert_eq!(fai("PUT", "/rischi/matrice".into(), Some(corta)).await.0, StatusCode::CONFLICT);
    let mut senza = ordito_rischi::matrice_di_prova();
    senza["categorie"].as_array_mut().unwrap().remove(0);
    assert_eq!(fai("PUT", "/rischi/matrice".into(), Some(senza)).await.0, StatusCode::CONFLICT);

    // Il calendario: una fase finita che apre `_rischi` ferma anche il responsabile.
    b.crea(&admin, "fasi_esercizio", json!({ "dati": { "dell_esercizio": es27, "codice": "rischi", "etichetta": "Rischi",
        "dal": "2020-01-01", "al": "2020-12-31", "collezioni": "_rischi" } })).await;
    assert_eq!(come("POST", format!("/rischi/{r1}/riesame"), Some(json!({ "probabilita": 1, "impatto": 1 }))).await.0, StatusCode::CONFLICT);

    // Le persone citate non si eliminano; la storia del rischio c'è.
    assert_eq!(fai("DELETE", format!("/elementi/{mario}"), None).await.0, StatusCode::CONFLICT);
    let righe: i64 = sqlx::query_scalar("select count(*) from base.storia where risorsa = 'rischio' and chiave = $1").bind(&r1).fetch_one(&db).await.unwrap();
    assert!(righe >= 4, "una riga per scrittura: {righe}");
}

/// R9: l'inventario delle emissioni. Il catalogo coi fattori per anno; i dati di attività con la fonte, la struttura e
/// il mese; i totali per scope, fonte, struttura e mese; una fonte senza fattore per l'anno che resta fuori e si dice;
/// l'inventario chiuso che ferma i dati e i fattori del suo anno; il riporto del totale nel consuntivo di un indicatore
/// annuale; la riapertura col motivo; chi legge e chi scrive.
#[sqlx::test(migrations = false)]
async fn l_inventario_delle_emissioni(db: PgPool) {
    let (b, admin) = banco_col_piano(db.clone()).await;
    let fai = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, admin) = (&b, &admin);
        async move { b.chiama(metodo, &percorso, Some(admin), corpo).await }
    };
    let (stato, e) = fai("PUT", "/emissioni/catalogo".into(), Some(ordito_emissioni::catalogo_di_prova())).await;
    assert_eq!(stato, StatusCode::OK, "{e}");
    let es27 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let es28 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2028 } })).await;
    let albero = |tipo: &'static str, es: String| {
        let fai = &fai;
        async move { fai("POST", "/alberi".into(), Some(json!({ "tipo": tipo, "esercizio": es }))).await.1["id"].as_str().unwrap().to_owned() }
    };
    let nodo = |albero: String, c: &'static str, campo: &'static str, titolo: &'static str, es: String| {
        let (b, admin, fai) = (&b, &admin, &fai);
        async move {
            let e = b.crea(admin, c, json!({ "dati": { campo: titolo, "esercizio": es } })).await;
            fai("POST", format!("/alberi/{albero}/nodi"), Some(json!({ "elemento": e }))).await.1["id"].as_str().unwrap().to_owned()
        }
    };
    let sede = nodo(albero("organigramma", es27.clone()).await, "settori", "nome", "Sede centrale", es27.clone()).await;
    let altrove = nodo(albero("organigramma", es28.clone()).await, "settori", "nome", "Sede 2028", es28.clone()).await;
    let azione = nodo(albero("piano", es27.clone()).await, "azioni", "titolo", "Meno emissioni", es27.clone()).await;
    let indicatore = |periodicita: &'static str| {
        let (fai, azione) = (&fai, &azione);
        async move {
            let (_, i) = fai("POST", format!("/piano/nodi/{azione}/indicatori"), Some(json!({ "nome": "Emissioni", "unita": "t CO2e", "andamento": "decrescente", "periodicita": periodicita, "decimali": 1 }))).await;
            i["id"].as_str().unwrap().to_owned()
        }
    };
    let (annuale, semestrale) = (indicatore("annuale").await, indicatore("semestrale").await);

    // Chi non ha `_emissioni` non legge.
    let anna = b.entra("anna").await;
    assert_eq!(b.chiama("GET", &format!("/emissioni/inventari/{es27}"), Some(&anna), None).await.0, StatusCode::FORBIDDEN);

    // I dati del 2027: gas per la sede, elettricità in due mesi, il treno che nel 2027 non ha fattore.
    let dato = |x: Value| fai("POST", format!("/emissioni/inventari/{es27}/dati"), Some(x));
    for x in [
        json!({ "fonte": "GAS", "struttura": sede, "quantita": 1000 }),
        json!({ "fonte": "ELE", "struttura": sede, "mese": 1, "quantita": 5000 }),
        json!({ "fonte": "ELE", "mese": 2, "quantita": 2000 }),
        json!({ "fonte": "TRENO", "quantita": 800, "nota": "Trasferte" }),
    ] {
        let (stato, e) = dato(x).await;
        assert_eq!(stato, StatusCode::OK, "{e}");
    }
    assert_eq!(dato(json!({ "fonte": "AEREO", "quantita": 1 })).await.0, StatusCode::BAD_REQUEST, "la fonte");
    assert_eq!(dato(json!({ "fonte": "GAS", "mese": 13, "quantita": 1 })).await.0, StatusCode::BAD_REQUEST, "il mese");
    assert_eq!(dato(json!({ "fonte": "GAS", "quantita": -1 })).await.0, StatusCode::BAD_REQUEST, "la quantità");
    assert_eq!(dato(json!({ "fonte": "GAS", "struttura": altrove, "quantita": 1 })).await.0, StatusCode::UNPROCESSABLE_ENTITY, "la struttura del 2028");
    let (_, inv) = fai("GET", format!("/emissioni/inventari/{es27}"), None).await;
    // Gas 1000 · 2 = 2 t; elettricità 7000 · 0,4 = 2,8 t; il treno fuori.
    let scope = |inv: &Value, s: u64| inv["perScope"].as_array().unwrap().iter().find(|x| x["scope"] == json!(s)).unwrap()["tCo2e"].as_f64();
    assert_eq!((inv["tCo2e"].as_f64(), scope(&inv, 1), scope(&inv, 2), inv["senzaFattore"].clone()), (Some(4.8), Some(2.0), Some(2.8), json!(["TRENO"])), "{inv}");
    assert_eq!((inv["perStruttura"][0]["titolo"].as_str(), inv["perStruttura"][0]["tCo2e"].as_f64()), (Some("Sede centrale"), Some(4.0)), "{inv}");
    assert_eq!(inv["perMese"].as_array().map(Vec::len), Some(3), "l'anno intero, gennaio, febbraio: {inv}");

    // Correggere ed eliminare; il riporto vuole l'inventario chiuso.
    let id = |inv: &Value, fonte: &str| inv["dati"].as_array().unwrap().iter().find(|d| d["fonte"] == json!(fonte)).unwrap()["id"].as_str().unwrap().to_owned();
    let (stato, x) = fai("PATCH", format!("/emissioni/dati/{}", id(&inv, "GAS")), Some(json!({ "quantita": 1500 }))).await;
    assert_eq!((stato, x["tCo2e"].as_f64()), (StatusCode::OK, Some(5.8)), "{x}");
    let (stato, x) = fai("DELETE", format!("/emissioni/dati/{}", id(&inv, "TRENO")), None).await;
    assert_eq!((stato, x["senzaFattore"].clone()), (StatusCode::OK, json!([])));
    let riporto = |indicatore: &str, misura: &str| fai("POST", format!("/emissioni/inventari/{es27}/riporta"), Some(json!({ "indicatore": indicatore, "misura": misura })));
    assert_eq!(riporto(&annuale, "totale").await.0, StatusCode::UNPROCESSABLE_ENTITY, "l'inventario è aperto");

    // Chiuso: i dati non cambiano, il fattore del 2027 nemmeno; uno per gli anni dopo sì.
    let (stato, x) = fai("POST", format!("/emissioni/inventari/{es27}/chiudi"), None).await;
    assert_eq!((stato, x["stato"].as_str(), x["puoi"]["riportare"].as_bool()), (StatusCode::OK, Some("chiuso"), Some(true)), "{x}");
    assert_eq!(dato(json!({ "fonte": "GAS", "quantita": 1 })).await.0, StatusCode::CONFLICT);
    let mut catalogo = ordito_emissioni::catalogo_di_prova();
    catalogo["fonti"][1]["fattori"][0]["kgCo2e"] = json!(0.5);
    assert_eq!(fai("PUT", "/emissioni/catalogo".into(), Some(catalogo)).await.0, StatusCode::CONFLICT, "il fattore che il 2027 chiuso usa");
    let mut catalogo = ordito_emissioni::catalogo_di_prova();
    catalogo["fonti"][0]["fattori"].as_array_mut().unwrap().push(json!({ "dalAnno": 2029, "kgCo2e": 1.9 }));
    assert_eq!(fai("PUT", "/emissioni/catalogo".into(), Some(catalogo)).await.0, StatusCode::OK, "un fattore per gli anni dopo");

    // Il riporto: un indicatore annuale dell'esercizio, il totale come consuntivo.
    assert_eq!(riporto(&semestrale, "totale").await.0, StatusCode::UNPROCESSABLE_ENTITY, "semestrale");
    let (stato, x) = riporto(&annuale, "totale").await;
    assert_eq!((stato, x["consuntivo"].as_f64()), (StatusCode::OK, Some(5.8)), "{x}");
    let (stato, x) = riporto(&annuale, "scope2").await;
    assert_eq!((stato, x["consuntivo"].as_f64()), (StatusCode::OK, Some(2.8)), "{x}");
    let (_, ii) = fai("GET", format!("/piano/nodi/{azione}/indicatori"), None).await;
    let v = &ii.as_array().unwrap().iter().find(|i| i["id"] == json!(annuale)).unwrap()["valori"][0];
    assert_eq!((v["consuntivo"].as_f64(), v["stato"].as_str()), (Some(2.8), Some("validato")), "{v}");

    // Riaprire vuole il motivo; l'esercizio coi dati non si elimina; la storia c'è.
    assert_eq!(fai("POST", format!("/emissioni/inventari/{es27}/riapri"), Some(json!({}))).await.0, StatusCode::BAD_REQUEST);
    let (stato, x) = fai("POST", format!("/emissioni/inventari/{es27}/riapri"), Some(json!({ "motivo": "Una bolletta in ritardo" }))).await;
    assert_eq!((stato, x["stato"].as_str(), x["motivo"].as_str()), (StatusCode::OK, Some("aperto"), Some("Una bolletta in ritardo")));
    assert_eq!(fai("DELETE", format!("/elementi/{es27}"), None).await.0, StatusCode::CONFLICT);
    let righe: i64 = sqlx::query_scalar("select count(*) from base.storia where risorsa in ('emissioni_dato', 'emissioni_inventario')").fetch_one(&db).await.unwrap();
    assert!(righe >= 8, "una riga per scrittura: {righe}");
}

/// R10: il prospetto degli standard. Il catalogo coi requisiti; le risposte da un indicatore del piano (l'ultimo
/// consuntivo validato), dall'inventario delle emissioni (provvisorio finché è aperto), in testo, o omesse col motivo;
/// la copertura e i conti; l'approvazione che una risposta riscritta perde; il catalogo che non toglie né cambia i
/// requisiti con risposte; il calendario; chi legge.
#[sqlx::test(migrations = false)]
async fn il_prospetto_degli_standard(db: PgPool) {
    let (b, admin) = banco_col_piano(db.clone()).await;
    let fai = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, admin) = (&b, &admin);
        async move { b.chiama(metodo, &percorso, Some(admin), corpo).await }
    };
    for (percorso, corpo) in [("/emissioni/catalogo", ordito_emissioni::catalogo_di_prova()), ("/standard/catalogo", ordito_standard::catalogo_di_prova())] {
        let (stato, e) = fai("PUT", percorso.into(), Some(corpo)).await;
        assert_eq!(stato, StatusCode::OK, "{percorso}: {e}");
    }
    let es27 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let es28 = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2028 } })).await;
    let indicatore = |es: String| {
        let (b, admin, fai) = (&b, &admin, &fai);
        async move {
            let (_, piano) = fai("POST", "/alberi".into(), Some(json!({ "tipo": "piano", "esercizio": es }))).await;
            let e = b.crea(admin, "azioni", json!({ "dati": { "titolo": "Pratiche più veloci", "esercizio": es } })).await;
            let (_, n) = fai("POST", format!("/alberi/{}/nodi", piano["id"].as_str().unwrap()), Some(json!({ "elemento": e }))).await;
            let (_, i) = fai("POST", format!("/piano/nodi/{}/indicatori", n["id"].as_str().unwrap()), Some(json!({ "nome": "Pratiche nei tempi", "unita": "%", "andamento": "crescente", "periodicita": "annuale" }))).await;
            i["id"].as_str().unwrap().to_owned()
        }
    };
    let (i27, i28) = (indicatore(es27.clone()).await, indicatore(es28.clone()).await);
    let prospetto = || fai("GET", format!("/standard/PROVA/prospetto?esercizio={es27}"), None);
    let riga = |p: &Value, r: &str| p["righe"].as_array().unwrap().iter().find(|x| x["requisito"] == json!(r)).unwrap().clone();

    // Senza risposte: i tre obbligatori mancano.
    let (stato, p) = prospetto().await;
    assert_eq!(stato, StatusCode::OK, "{p}");
    assert_eq!((p["conti"]["mancanti"].as_i64(), p["conti"]["copertura"].as_f64(), riga(&p, "P-4")["copertura"].as_str()), (Some(3), Some(0.0), Some("non_richiesto")), "{p}");
    assert_eq!(b.chiama("GET", &format!("/standard/PROVA/prospetto?esercizio={es27}"), Some(&b.entra("anna").await), None).await.0, StatusCode::FORBIDDEN);
    assert_eq!(fai("GET", format!("/standard/ALTRO/prospetto?esercizio={es27}"), None).await.0, StatusCode::NOT_FOUND);

    // Le risposte e i loro controlli.
    let rispondi = |requisito: &'static str, x: Value| {
        let mut corpo = json!({ "esercizio": es27, "standard": "PROVA", "requisito": requisito });
        corpo.as_object_mut().unwrap().extend(x.as_object().unwrap().clone());
        fai("PUT", "/standard/risposte".into(), Some(corpo))
    };
    let (stato, p) = rispondi("P-2", json!({ "fonte": "indicatore", "indicatore": i27 })).await;
    assert_eq!((stato, riga(&p, "P-2")["copertura"].as_str()), (StatusCode::OK, Some("senza_valore")), "senza consuntivo: {p}");
    assert_eq!(rispondi("P-2", json!({ "fonte": "indicatore", "indicatore": i28 })).await.0, StatusCode::UNPROCESSABLE_ENTITY, "un altro esercizio");
    assert_eq!(rispondi("P-3", json!({ "fonte": "indicatore", "indicatore": i27 })).await.0, StatusCode::UNPROCESSABLE_ENTITY, "un qualitativo");
    assert_eq!(rispondi("P-4", json!({ "fonte": "omesso" })).await.0, StatusCode::BAD_REQUEST, "omettere vuole il motivo");
    assert_eq!(rispondi("P-9", json!({ "fonte": "omesso", "testo": "x" })).await.0, StatusCode::BAD_REQUEST, "il requisito");
    let (stato, e) = fai("PUT", format!("/piano/indicatori/{i27}/valori/1"), Some(json!({ "target": 90, "consuntivo": 92 }))).await;
    assert_eq!(stato, StatusCode::OK, "{e}");
    rispondi("P-1", json!({ "fonte": "emissioni", "misura": "totale" })).await;
    rispondi("P-3", json!({ "fonte": "testo", "testo": "La politica ambientale adottata con la delibera 12." })).await;
    let (_, p2) = rispondi("P-4", json!({ "fonte": "omesso", "testo": "I contatori arrivano nel 2028" })).await;
    let r2 = riga(&p2, "P-2");
    assert_eq!((r2["copertura"].as_str(), r2["risposta"]["valore"].as_f64(), r2["risposta"]["unita"].as_str()), (Some("coperto"), Some(92.0), Some("%")), "{r2}");
    let r1 = riga(&p2, "P-1");
    assert_eq!((r1["risposta"]["valore"].as_f64(), r1["risposta"]["provvisorio"].as_bool()), (Some(0.0), Some(true)), "inventario vuoto e aperto: {r1}");
    assert_eq!(p2["conti"], json!({ "requisiti": 4, "obbligatori": 3, "coperti": 3, "omessi": 1, "senzaValore": 0, "mancanti": 0, "approvati": 0, "copertura": 100.0 }), "{p2}");

    // L'inventario dà il valore; chiuso, non è più provvisorio.
    fai("POST", format!("/emissioni/inventari/{es27}/dati"), Some(json!({ "fonte": "GAS", "quantita": 1000 }))).await;
    fai("POST", format!("/emissioni/inventari/{es27}/chiudi"), None).await;
    let r1 = riga(&prospetto().await.1, "P-1");
    assert_eq!((r1["risposta"]["valore"].as_f64(), r1["risposta"]["provvisorio"].as_bool()), (Some(2.0), Some(false)), "{r1}");

    // L'approvazione; riscritta, la risposta torna da rivedere.
    let id3 = riga(&prospetto().await.1, "P-3")["risposta"]["id"].as_str().unwrap().to_owned();
    let (stato, p) = fai("POST", format!("/standard/risposte/{id3}/approva"), None).await;
    assert_eq!((stato, riga(&p, "P-3")["risposta"]["stato"].as_str(), p["conti"]["approvati"].as_i64()), (StatusCode::OK, Some("approvata"), Some(1)), "{p}");
    assert!(riga(&p, "P-3")["risposta"]["approvataIl"].is_string());
    assert_eq!(fai("POST", format!("/standard/risposte/{id3}/approva"), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    let (_, p) = rispondi("P-3", json!({ "fonte": "testo", "testo": "La politica ambientale aggiornata." })).await;
    assert_eq!(riga(&p, "P-3")["risposta"]["stato"].as_str(), Some("da_rivedere"));

    // Il catalogo non toglie un requisito con risposte e non ne cambia il tipo.
    let mut c = ordito_standard::catalogo_di_prova();
    c["standard"][0]["requisiti"].as_array_mut().unwrap().pop();
    assert_eq!(fai("PUT", "/standard/catalogo".into(), Some(c)).await.0, StatusCode::CONFLICT);
    let mut c = ordito_standard::catalogo_di_prova();
    c["standard"][0]["requisiti"][2]["tipo"] = json!("quantitativo");
    assert_eq!(fai("PUT", "/standard/catalogo".into(), Some(c)).await.0, StatusCode::CONFLICT);

    // Togliere una risposta; l'esercizio con risposte non si elimina; il calendario ferma le scritture.
    let id4 = riga(&prospetto().await.1, "P-4")["risposta"]["id"].as_str().unwrap().to_owned();
    let (stato, p) = fai("DELETE", format!("/standard/risposte/{id4}"), None).await;
    assert_eq!((stato, riga(&p, "P-4")["copertura"].as_str()), (StatusCode::OK, Some("non_richiesto")));
    assert_eq!(fai("DELETE", format!("/elementi/{es27}"), None).await.0, StatusCode::CONFLICT);
    b.crea(&admin, "fasi_esercizio", json!({ "dati": { "dell_esercizio": es27, "codice": "bilancio", "etichetta": "Bilancio",
        "dal": "2020-01-01", "al": "2020-12-31", "collezioni": "_standard" } })).await;
    assert_eq!(rispondi("P-4", json!({ "fonte": "omesso", "testo": "Ancora niente" })).await.0, StatusCode::CONFLICT);
    let righe: i64 = sqlx::query_scalar("select count(*) from base.storia where risorsa = 'standard_risposta'").fetch_one(&db).await.unwrap();
    assert!(righe >= 7, "una riga per scrittura: {righe}");
}

/// R11: l'assistente. Spento senza fornitore (409); acceso, i quattro compiti col modello finto, che rimanda la domanda
/// e così mostra il contesto: la motivazione con l'indicatore e i suoi periodi, la relazione col piano, il requisito
/// con le emissioni, la domanda coi rischi. Il contesto è quello che l'utente vede: chi non legge i rischi, le
/// emissioni o le collezioni dei nodi non li manda al modello. Senza `_assistente` niente; un errore del modello è un
/// 503; ogni richiesta resta nel registro, senza il testo.
#[sqlx::test(migrations = false)]
async fn l_assistente(db: PgPool) {
    let (b, admin) = banco_col_piano(db.clone()).await;
    let fai = |metodo: &'static str, percorso: String, corpo: Option<Value>| {
        let (b, admin) = (&b, &admin);
        async move { b.chiama(metodo, &percorso, Some(admin), corpo).await }
    };
    for (percorso, corpo) in [
        ("/emissioni/catalogo", ordito_emissioni::catalogo_di_prova()),
        ("/standard/catalogo", ordito_standard::catalogo_di_prova()),
        ("/rischi/matrice", ordito_rischi::matrice_di_prova()),
    ] {
        assert_eq!(fai("PUT", percorso.into(), Some(corpo)).await.0, StatusCode::OK, "{percorso}");
    }
    let es = b.crea(&admin, "esercizi", json!({ "dati": { "anno": 2027 } })).await;
    let (_, piano) = fai("POST", "/alberi".into(), Some(json!({ "tipo": "piano", "esercizio": es }))).await;
    let piano = piano["id"].as_str().unwrap().to_owned();
    let nodo = |c: &'static str, titolo: &'static str, padre: Option<String>| {
        let (b, admin, fai, piano, es) = (&b, &admin, &fai, &piano, &es);
        async move {
            let e = b.crea(admin, c, json!({ "dati": { "titolo": titolo, "esercizio": es } })).await;
            fai("POST", format!("/alberi/{piano}/nodi"), Some(json!({ "elemento": e, "padre": padre }))).await.1["id"].as_str().unwrap().to_owned()
        }
    };
    let s = nodo("strategici", "Servizi più vicini", None).await;
    let a1 = nodo("azioni", "Sportello unico", Some(s)).await;
    let (_, i) = fai("POST", format!("/piano/nodi/{a1}/indicatori"), Some(json!({ "nome": "Pratiche chiuse nei tempi", "unita": "%", "andamento": "crescente", "periodicita": "annuale" }))).await;
    let i = i["id"].as_str().unwrap().to_owned();
    assert_eq!(fai("PUT", format!("/piano/indicatori/{i}/valori/1"), Some(json!({ "target": 90, "consuntivo": 80, "motivazione": "Da scrivere" }))).await.0, StatusCode::OK);
    fai("POST", format!("/emissioni/inventari/{es}/dati"), Some(json!({ "fonte": "GAS", "quantita": 1000 }))).await;
    fai("POST", "/rischi".into(), Some(json!({ "nodo": a1, "titolo": "Organico ridotto allo sportello", "probabilita": 3, "impatto": 3 }))).await;

    // Spento: lo stato lo dice, i compiti rispondono 409.
    ordito_assistente::configura(None);
    let (_, st) = fai("GET", "/assistente".into(), None).await;
    assert_eq!((st["acceso"].as_bool(), st["puoi"].as_bool()), (Some(false), Some(false)));
    assert_eq!(fai("POST", "/assistente/domanda".into(), Some(json!({ "esercizio": es, "domanda": "Come va?" }))).await.0, StatusCode::CONFLICT);

    // Acceso col modello finto.
    ordito_assistente::configura(Some(std::sync::Arc::new(ordito_assistente::Finto)));
    let (_, st) = fai("GET", "/assistente".into(), None).await;
    assert_eq!((st["acceso"].as_bool(), st["modello"].as_str(), st["puoi"].as_bool()), (Some(true), Some("finto"), Some(true)));
    let testo = |v: &Value| v["testo"].as_str().unwrap_or_default().to_owned();
    let (stato, p) = fai("POST", "/assistente/motivazione".into(), Some(json!({ "indicatore": i, "periodo": 1 }))).await;
    assert_eq!(stato, StatusCode::OK, "{p}");
    let t = testo(&p);
    for atteso in ["PROPOSTA", "Servizi più vicini › 001.001 Sportello unico", "«Pratiche chiuse nei tempi»", "target 90, consuntivo 80", "fuori target", "«Da scrivere»"] {
        assert!(t.contains(atteso), "manca «{atteso}»: {t}");
    }
    assert_eq!((p["modello"].as_str(), p["troncato"].as_bool()), (Some("finto"), Some(false)));
    assert_eq!(fai("POST", "/assistente/motivazione".into(), Some(json!({ "indicatore": i, "periodo": 2 }))).await.0, StatusCode::BAD_REQUEST);
    let t = testo(&fai("POST", "/assistente/relazione".into(), Some(json!({ "albero": piano }))).await.1);
    assert!(t.contains("Piano della performance") && t.contains("001.001 Sportello unico") && t.contains("raggiungimento 88.9%"), "{t}");
    let t = testo(&fai("POST", "/assistente/requisito".into(), Some(json!({ "esercizio": es, "standard": "PROVA", "requisito": "P-1" }))).await.1);
    assert!(t.contains("P-1 «Emissioni di gas serra»") && t.contains("Totale 2 t CO2e") && t.contains("inventario aperto"), "{t}");
    let (stato, p) = fai("POST", "/assistente/domanda".into(), Some(json!({ "esercizio": es, "domanda": "Quali rischi sono aperti?", "lingua": "en" }))).await;
    let t = testo(&p);
    assert!(stato == StatusCode::OK && t.contains("## Rischi") && t.contains("R-001 «Organico ridotto allo sportello»: Alto (9), aperto") && t.contains("Quali rischi sono aperti?"), "{t}");
    assert_eq!(fai("POST", "/assistente/domanda".into(), Some(json!({ "esercizio": es, "domanda": "  " }))).await.0, StatusCode::BAD_REQUEST);

    // Il contesto di chi vede meno: Anna col solo assistente, gli alberi e il piano.
    let anna = b.entra("anna").await;
    assert_eq!(b.chiama("POST", "/assistente/domanda", Some(&anna), Some(json!({ "esercizio": es, "domanda": "x" }))).await.0, StatusCode::FORBIDDEN, "senza `_assistente`");
    let ruolo = json!({ "nome": "programmatore", "etichetta": "Programmatore", "permessi": [
        { "collezione": "_assistente", "leggere": true }, { "collezione": "_alberi", "leggere": true }, { "collezione": "_piano", "leggere": true } ] });
    let (stato, e) = fai("PUT", "/ruoli/programmatore".into(), Some(ruolo)).await;
    assert!(stato.is_success(), "{e}");
    let anna = b.entra("anna").await;
    let (stato, p) = b.chiama("POST", "/assistente/domanda", Some(&anna), Some(json!({ "esercizio": es, "domanda": "Come va?" }))).await;
    let t = testo(&p);
    assert_eq!(stato, StatusCode::OK, "{p}");
    assert!(t.contains("«Pratiche chiuse nei tempi»") && t.contains("(titolo non visibile)"), "il piano sì, i titoli delle collezioni che non legge no: {t}");
    assert!(!t.contains("Rischi") && !t.contains("Emissioni") && !t.contains("Sportello unico"), "niente rischi, emissioni, titoli: {t}");
    assert_eq!(b.chiama("POST", "/assistente/requisito", Some(&anna), Some(json!({ "esercizio": es, "standard": "PROVA", "requisito": "P-1" }))).await.0, StatusCode::FORBIDDEN, "senza `_standard`");

    // Un errore del modello è un 503; il registro tiene ogni richiesta, senza il testo; lo leggono gli amministratori.
    assert_eq!(fai("POST", "/assistente/domanda".into(), Some(json!({ "esercizio": es, "domanda": "ERRORE-FINTO" }))).await.0, StatusCode::SERVICE_UNAVAILABLE);
    let (stato, rr) = fai("GET", "/assistente/richieste".into(), None).await;
    assert_eq!(stato, StatusCode::OK, "{rr}");
    let compiti: Vec<(&str, &str)> = rr.as_array().unwrap().iter().map(|r| (r["compito"].as_str().unwrap(), r["esito"].as_str().unwrap())).collect();
    assert_eq!(compiti[0], ("domanda", "errore"), "{rr}");
    assert!(compiti.contains(&("motivazione", "ok")) && compiti.contains(&("relazione", "ok")) && compiti.contains(&("requisito", "ok")), "{rr}");
    assert!(!rr.to_string().contains("Pratiche chiuse"), "il registro non tiene il testo");
    assert_eq!(b.chiama("GET", "/assistente/richieste", Some(&anna), None).await.0, StatusCode::FORBIDDEN);
    ordito_assistente::configura(None);
}
