# Ordito EPM: piano di lavoro

Documento per Claude Code. Decisioni prese il 18 ottobre 2026. Una fase è finita quando i suoi criteri sono veri,
`make test` è verde e `nucleo check` è verde sulle app toccate.

## 1. Cosa si costruisce

Un prodotto per il ciclo «piano, indicatori, raccolta, approvazioni, documenti»: la performance di un ente
pubblico, il piano di sostenibilità di un'azienda. Ogni installazione è il core più un **pacchetto d'installazione**
(livelli, etichette, campi, ruoli, flussi, calendario, moduli accesi). Gira come binario su VM con nginx davanti,
anche sulla porta che prima era di Tomcat.

## 2. Su cosa si appoggia: Ordito com'è oggi

| Concetto | In Ordito c'è già | Cosa manca, e dove va |
| --- | --- | --- |
| Utenti, ruoli e permessi per risorsa, ambito (tutti, gruppo, propri), gruppi | `ordito-base` | — |
| Accesso: password, TOTP, identity provider, freno, «accedi come» | `ordito-base` | — |
| File con varianti, sicurezza delle risposte | `ordito-base` | versioni, testo estratto, legame a un elemento qualunque → **Ordito** |
| Modello come dato, campi, validazione, ricerca, importazione | `ordito-dati` | è il meccanismo dei **campi estesi**: si usa così |
| Flussi degli stati configurabili, transizioni limitate per ruolo | `ordito-dati` (`flussi.rs`) | motivo obbligatorio per respingere; «riapri se modificato» → **Ordito** |
| Versioni come differenza, promozione | `ordito-dati` (`versioni.rs`) | la **variazione** (piano di Ordito, A6) |
| Registro delle modifiche nella transazione | `ordito-dati` (`registro.rs`) | revisione, `Lavoro`, stato completo, contratto della storia (piano di Ordito, A1–A8) |
| Primo avvio da file, `ordito nuovo` | `progetto.rs` | il pacchetto è un progetto di Ordito con qualche file in più (§5) |
| Ente ed esercizio, persone e incarichi, profili per esercizio, calendario a fasi | — | **qui** (crate `ordito-ente`) |
| Albero generico per esercizio: organigramma, piano e ogni altra gerarchia (§4) | — | **qui** (crate `ordito-albero`) |
| Indicatori, valori, consuntivi | — | **qui** (crate `ordito-piano`) |

## 3. La struttura del repository

```
ordito-epm/
├── Cargo.toml          workspace; dipende da ordito-base e ordito-dati per path
│                       (../AI/NUCLEO/ordito/crates/…), poi per git con un tag
├── crates/
│   ├── assistente/     l'assistente su un endpoint configurabile (R11)
│   ├── ente/           ente, esercizio, persone, profili, calendario
│   ├── albero/         l'albero generico per esercizio (organigramma, piano, …)
│   ├── piano/          indicatori, valori, consuntivi
│   ├── emissioni/      l'inventario delle emissioni (R9)
│   ├── rischi/         il registro dei rischi (R8)
│   ├── standard/       gli standard di rendicontazione (R10)
│   ├── valutazione/    le schede della valutazione individuale (R7)
│   └── epm/            il binario del prodotto (come crates/cms di Ordito)
├── app/
│   └── programmazione/ l'app Nucleo; dichiara le librerie ordito-base-ui e ordito-dati-ui
├── esempi/
│   ├── comune-esempio/ pacchetto di un Comune inventato
│   └── azienda-esempio/ pacchetto di un'azienda inventata
├── strumenti/vm/       servizio systemd, nginx, .env d'esempio (dal piano di Ordito, parte C)
├── Makefile  compose.yaml  CLAUDE.md  PIANO.md
```

## 4. Alberi ed elementi (deciso il 7 dicembre 2026)

Gli oggetti sono di due tipi: **l'albero**, che porta solo la gerarchia, e **gli elementi**, che portano il contenuto.

- **L'albero** è uno solo per forma e serve all'organigramma, al piano e a ogni altra gerarchia. Ha un tipo e un
  esercizio: l'organigramma del 2027 è quello del 2027, e riorganizzare non riscrive gli anni prima. È tipizzato nel
  crate `albero`, perché è la parte che si legge di più. Il nodo porta padre, percorso dei codici, profondità e ordine,
  così che un albero intero si legga con una query sola e un diritto dato su un nodo valga sul suo sottoalbero.
- **Due codici.** Quello interno è l'identità del nodo: si può scegliere alla nascita, poi non cambia, perché le regole
  e le espressioni lo citano. Quello completo (`001.002`) è la posizione: si ricava dall'albero e si ricalcola dopo un
  riordino.
- **Ogni nodo porta un elemento, uno solo**; non ci sono nodi vuoti, e un elemento sta in un punto solo di un solo
  albero. **Un nodo non si cancella, si chiude**: i dati raccolti sotto restano e i documenti continuano a citarlo.
- **Gli elementi sono elementi del motore dei dati**, una collezione per tipo dichiarata nel pacchetto: della
  programmazione (obiettivi strategici, operativi, gestionali, azioni…) e delle strutture (settori, uffici,
  servizi…). Campi del cliente, stati, storia e permessi vengono dal motore. I legami fra alberi passano dagli
  elementi: un obiettivo ha la sua struttura responsabile, che è un elemento dell'organigramma.
- **I tipi stanno su una scala**, dichiarata nel pacchetto per ogni albero: per ogni tipo la collezione, il gradino e
  se porta il flusso di proposta e validazione e gli indicatori. Un figlio sta sotto un padre dello stesso gradino o
  di uno più alto, mai di uno più basso: il gradino si può saltare e ripetere, ed è la ripetizione che dà la
  profondità.
- **Il nuovo esercizio** clona l'albero e una parte dei campi di ogni elemento (quali, lo dice il pacchetto per
  tipo). Le copie nascono indipendenti: nessun legame con l'elemento dell'anno prima.
- **Gli indicatori e i valori sono tipizzati** nel crate `piano` (numeri, periodi, base, target, consuntivo,
  scostamento calcolato secondo l'andamento, motivazione fuori target), con lo **stato sul valore**: in lavorazione,
  proposto, validato, respinto; transizioni in un posto solo; motivo obbligatorio per respingere; un valore validato
  riscritto torna in lavorazione.
- **Da misurare in R1**: la lettura degli elementi di un albero di qualche migliaio di nodi, con i tempi di oggi.

## 5. Il pacchetto d'installazione

È un progetto di Ordito (`modello.json`, `ruoli.json`, `flussi`) con in più `piano.json` (livelli ed etichette),
`calendario.json` (fasi e finestre), `classificazioni/` (tassonomie riusabili; l'esempio può usare gli SDG
dell'Agenda 2030, che sono pubblici) e `installazione.json` (nome, lingue, tema, moduli accesi, accesso). Si carica
al primo avvio su un database vuoto, poi vive nel database. I due pacchetti d'esempio hanno ciascuno le proprie
prove end-to-end, che sono le **prove di contratto** del core.

## 6. Storia e accettazione delle modifiche

Si usa ciò che il piano di Ordito costruisce (`PIANO-STORIA-E-DEPLOY.md`, parte A): revisione, `Lavoro`, stato
completo, revisione con nome e atto, contratto `/api/storia/…`. In più, qui:

- **la variazione del piano**: un pacchetto di proposte sui nodi approvate insieme, con numero, data e atto (la
  delibera); diventa la revisione con nome da cui si ricostruisce il piano com'era dopo la variazione;
- **la relazione** legge il piano all'ultima revisione dell'anno, accanto ai consuntivi;
- **le forzature** del raggiungimento sono proposte con motivo obbligatorio, visibili a chi valuta.

## 7. Le fasi

| Fase | Contenuto | Finita quando |
| --- | --- | --- |
| **R0** | Workspace, dipendenze da Ordito per path, binario `ordito-epm` con la redazione dentro, app Nucleo con `nucleo nuova`, `Makefile`, `compose.yaml`, porte | `make test` verde; il binario parte e risponde a `salute`; l'app mostra accesso e guscio di `ordito-base-ui` |
| **R1** | Crate `ente` (ente, esercizio, persone e incarichi, profili per esercizio, calendario a fasi che blocca la scrittura con un 409) e crate `albero` (§4) con l'organigramma e le strutture; la misura di §4 | la scala dei tipi, i codici, la chiusura e il riporto all'esercizio nuovo provati; periodi che non si sovrappongono; scrivere in una fase chiusa dà 409; l'albero di qualche migliaio di nodi si legge nei tempi |
| **R2** | Crate `piano`: il piano sull'albero, indicatori, valori con il loro stato, consuntivazione; pagine Nucleo di programmazione e consuntivazione | un piano di cento nodi del Comune d'esempio si scrive, si consuntiva e si valida a schermo |
| **R3** | Variazione, relazione, forzature; pagine della storia e del confronto | le prove di §8 |
| **R4** | I due pacchetti d'esempio completi, ciascuno da un database vuoto | le loro prove end-to-end verdi |
| **R5** | Deploy su VM: binario Linux statico, systemd, nginx sulla porta di Tomcat, runbook (dalla parte C del piano di Ordito) | la prova in contenitore che fa il giro del runbook |
| **R6** | Le lacune di R3 e R4: la storia del singolo nodo; gli alberi in più lingue (`?lingua` sui titoli dei nodi, le etichette dei tipi d'albero e del modulo dell'ente) | le prove in `make test` e i giri di `make prove-esempi` verdi; le pagine guardate in italiano e in inglese, desktop e telefono |
| **R7** | La valutazione individuale (§9): il modello di scheda nel pacchetto (`valutazione.json`), la scheda di una persona per esercizio col valutatore, gli obiettivi presi dal piano e i comportamenti su una scala, il flusso e il punteggio | `la_valutazione_individuale` in `make test` e la scheda nei giri di `make prove-esempi` verdi; le pagine guardate in italiano e in inglese, desktop e telefono |
| **R8** | Il registro dei rischi (§9): la matrice nel pacchetto (`rischi.json`), i rischi sui nodi degli alberi con la valutazione inerente e i riesami, le misure di trattamento, la mappa | `il_registro_dei_rischi` in `make test` e il rischio nei giri di `make prove-esempi` verdi; le pagine guardate in italiano e in inglese, desktop e telefono |
| **R9** | La carbon footprint (§9): il catalogo delle fonti coi fattori per anno nel pacchetto (`emissioni.json`), i dati di attività per esercizio, l'inventario coi totali per scope, la chiusura, il riporto di un totale nel piano | `l_inventario_delle_emissioni` in `make test` e l'inventario nei giri di `make prove-esempi` verdi; la pagina guardata in italiano e in inglese, desktop e telefono |
| **R10** | Gli standard di rendicontazione ESG (§9): i requisiti degli standard nel pacchetto (`standard.json`), le risposte per esercizio dagli indicatori, dall'inventario delle emissioni, in testo o omesse, l'approvazione, il prospetto di copertura | `il_prospetto_degli_standard` in `make test` e il prospetto nei giri di `make prove-esempi` verdi; la pagina guardata in italiano e in inglese, desktop e telefono |
| **R11** | L'assistente (§9): un endpoint configurabile (nessun fornitore cablato), spento di default; proposte di motivazioni, bozza della relazione, testi dei requisiti, domande sull'esercizio, dai dati che l'utente vede; niente si scrive da solo; il registro delle richieste | `l_assistente` in `make test` col modello finto, la prova HTTP dei due protocolli su un endpoint locale; le pagine guardate con un endpoint finto, in italiano e in inglese, desktop e telefono |

## Stato

- **R0 fatta** (7 dicembre 2026). Workspace con le librerie di Ordito per percorso, binario `ordito-epm` (schema
  `epm`, comandi della base e del motore dei dati, `contratto`), app `app/programmazione` creata con `nucleo nuova` e
  portata sul guscio di `ordito-base-ui` e `ordito-dati-ui` come il CRM, `Makefile`, `compose.yaml`. Porte: 8110,
  4220, 5440. La storia e il deploy su VM di Ordito (`PIANO-STORIA-E-DEPLOY.md`) sono già fatti; si parte senza
  aspettare `performplus-framework` (decisione del 7 dicembre 2026).

- **R1a fatta** (7 dicembre 2026). Crate `ente`: il modulo `ente` del motore dei dati (ente, esercizi col flusso
  in preparazione, aperto, chiuso; fasi dell'esercizio; fasi tipo da cui «Prepara il calendario» le scrive, con lo
  scarto d'anno), compilato nel binario e allineato a ogni avvio prima dei moduli del pacchetto; il calendario come
  `Regole` del prodotto. Un elemento appartiene a un esercizio col campo `esercizio`; una collezione che una fase
  elenca si scrive, si modifica e si elimina solo mentre una di quelle fasi è aperta, se no 409 col perché; un
  esercizio chiuso non si scrive. Vuole R-128 di Ordito (il 409 e le regole sull'eliminazione).

- **R1b fatta** (8 dicembre 2026). Crate `albero` (§4): le tabelle `albero_tipo`, `albero` (uno per tipo ed esercizio)
  e `albero_nodo` (padre, codice interno, posizione `001.002`, percorso, profondità, ordine, chiusura), nello schema
  del motore; l'API `/api/alberi` per tipi, alberi, nodi, spostamenti, chiusura e riporto, ogni operazione in un
  `Lavoro` con la storia dei nodi. La scala sta nel tipo d'albero (collezione, gradino, campo del titolo, campi
  riportati); un figlio non sta sotto un gradino più basso. Il nodo prende un elemento già creato con l'API del motore,
  della scala, del suo esercizio e in nessun altro nodo. Il codice interno si sceglie o lo dà il server e non cambia;
  la posizione si ricalcola a ogni spostamento. Un nodo si chiude col suo sottoalbero; l'elemento di un nodo non si
  elimina e non cambia esercizio (409, `RegoleAlbero`, in fila col calendario). Il riporto clona i nodi aperti con gli
  stessi codici, elementi nuovi coi campi riportati, sotto i permessi e le regole delle collezioni. I tipi si scrivono
  per ora dall'API (amministratori); dal pacchetto (`alberi.json`) in R4.
  Misura su 3.000 nodi (100 settori con 29 uffici, in release): un nodo nuovo 5,3 ms, l'albero intero coi titoli
  17,4 ms, il riporto 4,1 s; in debug 9,3 ms, 110 ms e 12,2 s.

- **R1c fatta** (8 dicembre 2026). Nel modulo `ente` (1.1.0) le persone (collegate all'utente di Ordito), i tipi
  d'incarico (Responsabile unico, Referente, Collaboratore), gli incarichi (persona, tipo, struttura, esercizio, dal…
  al…) e i profili per esercizio (persona, esercizio, ruolo). Le regole in `Persone`, in fila con il calendario e gli
  alberi: la struttura è l'elemento di un nodo aperto di un albero dell'esercizio e le date stanno dentro l'esercizio;
  una persona non ha due incarichi dello stesso tipo sulla stessa struttura in giorni comuni, un tipo unico ha una
  persona sola per struttura alla volta (422, col chi e il quando); una modifica si giudica coi dati di prima più
  quelli nuovi. Un profilo per persona ed esercizio, con un ruolo che c'è. Chi non è amministratore scrive gli
  elementi di un esercizio solo col profilo che ha lì e solo quello che il suo ruolo permette (403); il ruolo
  dell'utente resta il primo filtro, il profilo restringe e non allarga; la lettura non passa dai profili. Un ruolo
  che cambia con l'esercizio vorrebbe un `Chi` con più ruoli in Ordito.

- **R2a fatta** (8 dicembre 2026). Crate `piano`: le tabelle `indicatore` (sul nodo, con codice, nome, unità,
  andamento, periodicità, decimali, base, tolleranza) e `valore` (uno per periodo dell'anno: target, consuntivo,
  motivazione, stato, motivo); l'API `/api/piano` per gli indicatori di un nodo e di un albero intero, la loro
  definizione e chiusura, la scrittura e le transizioni dei valori, il riporto. Gli indicatori stanno dove la scala
  del tipo d'albero lo dice (`indicatori`), e la `validazione` decide se i valori passano dalla proposta: proponi,
  valida, respingi col motivo, in un posto solo (`transita`); un valore riscritto torna in lavorazione, senza
  validazione un valore scritto è validato. Lo scostamento segue l'andamento, oltre la tolleranza è fuori target e
  allora la motivazione è obbligatoria. I target e le definizioni si scrivono nelle fasi che aprono `_target`, i
  consuntivi in quelle che aprono `_consuntivi`; la risorsa `_piano` dei ruoli, anche nel profilo dell'esercizio.
  Il riporto passa gli indicatori aperti ai nodi con lo stesso codice dell'albero nuovo, con la base dall'ultimo
  consuntivo. Un piano di cento nodi (4 strategici, 16 operativi, 80 azioni) si scrive, si consuntiva e si valida in
  3,4 s in debug. Le pagine Nucleo con la R2b.

- **R2b fatta** (8 dicembre 2026). Le pagine Nucleo del piano nell'app di programmazione, con la sezione «Piano» in
  cima al menù e le risorse `_alberi` e `_piano` fra quelle dei ruoli: **Piani** (gli alberi degli esercizi, e uno
  nuovo per tipo ed esercizio), **Programmazione** (l'albero a sinistra; a destra il nodo, i suoi indicatori con i
  target per periodo, la finestra per un nodo nuovo, che crea l'elemento e il nodo, e quella dell'indicatore) e
  **Consuntivazione** (una riga per periodo di ogni indicatore aperto: consuntivo, motivazione, scostamento, stato,
  proponi, valida, respingi col motivo in una finestra; filtro e conteggi per stato). `prove/comune-esempio.mjs` scrive
  il piano d'esempio del Comune di Valdoria (21 nodi) su un database di sviluppo; il giro programmazione,
  consuntivazione, rifiuto e validazione è stato fatto nel browser, su desktop e telefono. Di passaggio: lo schema
  `Indicatore` del piano copriva quello dei cruscotti del motore; ora è `IndicatoreDelPiano`, e la prova
  `ogni_schema_del_contratto_ha_un_nome_suo` guarda i sorgenti di EPM, della base e del motore.

- **R3 decisa** (8 dicembre 2026), in quattro passi: R3a ricostruzione e confronto, R3b variazione, R3c raggiungimento,
  forzature e relazione, R3d pagine. Chiusa la fase che apre `_target`, nodi, indicatori e target si cambiano solo con
  una variazione, che una fase apre con `_variazioni`. Il raggiungimento è una media pesata (un peso sull'indicatore e
  sul nodo), con il tetto al 100%. Le forzature le valida chi valida i valori (promuovere su `_piano`).

- **R3a fatta** (8 dicembre 2026). Il modulo `storia` del crate `piano`: `GET /api/piano/alberi/{albero}/stato?alla=N`
  (il piano com'era: i nodi e gli indicatori dalle righe di `base.storia`, la posizione ricalcolata da padre e ordine
  di allora, gli elementi dal registro del motore; un valore senza righe era vuoto), `…/confronto?da=&a=` (nodi e
  indicatori nati, chiusi o cambiati: posizione, padre, campi dell'elemento, definizione e target; i consuntivi no) e
  `…/revisioni` (quelle che hanno toccato l'albero, i suoi nodi, i loro elementi, indicatori e valori). La prova §8.2,
  `il_piano_com_era`: tre cambi di titolo e target, uno spostamento e una chiusura, ciascuno com'era.

- **R3b fatta** (8 dicembre 2026). Il modulo `variazioni` del crate `piano` (tabelle `variazione` e
  `variazione_proposta`): una variazione ha numero, nome unico, atto, stato (aperta, approvata, respinta) e proposte
  in ordine (campi di un elemento, nodo nuovo col suo elemento, nodo chiuso, indicatore nuovo, cambiato o chiuso,
  target); una proposta può nominare il nodo o l'indicatore nato in una proposta di prima. Ogni proposta si prova
  applicando tutta la variazione in una transazione che si annulla; approvare applica tutto in una revisione
  `variazione` col nome e l'atto, o niente, e l'errore dice quale proposta; respingere vuole il motivo. Le variazioni
  si scrivono nelle fasi che aprono `_variazioni`, e dentro una variazione il calendario guarda solo quella fase. I
  nodi ora si scrivono nelle fasi che aprono `_alberi`. In Ordito (R-136) `crea_con_righe` e `modifica_con_righe` sono
  pubbliche, per scrivere elementi nel lavoro della variazione. Prova `la_variazione_del_piano` (§8.3, §8.4).

- **R3c fatta** (8 dicembre 2026). Il modulo `raggiungimento` del crate `piano` (migrazione 0003: `peso` sugli
  indicatori, tabelle `peso_nodo` e `forzatura`). Il raggiungimento di un valore validato con target e consuntivo è 100
  se non è fuori target, altrimenti il rapporto secondo l'andamento, fra 0 e 100; quello dell'indicatore la media dei
  suoi periodi; quello del nodo la media pesata di indicatori e figli aperti. Le forzature (su nodo o indicatore, col
  motivo, nelle fasi che aprono `_consuntivi`) si validano o si respingono col motivo da chi valida i valori; la
  validata prende il posto del calcolato anche per il padre, una nuova supera la vecchia. Il peso di un nodo si scrive
  con `_target` o con una variazione (`peso_nodo`). La relazione legge il piano all'ultima revisione prima della fine
  dell'esercizio (o `alla`) coi consuntivi di adesso. Prova `raggiungimento_forzature_e_relazione`.

- **R3d fatta** (8 dicembre 2026). Le pagine Nucleo: **Variazioni** (`/piano/:albero/variazioni`: l'elenco, una
  variazione nuova col nome e l'atto, le proposte descritte coi nomi dell'albero, la finestra per aggiungerne una di
  ogni tipo, anche su ciò che nasce nella variazione, approva e respingi col motivo), **Storia** (`…/storia`: le
  revisioni dell'albero, le variazioni col nome e l'atto, e il confronto fra due revisioni campo per campo) e
  **Relazione** (`…/relazione`: il raggiungimento calcolato ed effettivo di ogni nodo e indicatore, coi periodi, e le
  forzature da proporre, validare o respingere). Guardate nel browser sul Comune di Valdoria, desktop e telefono, senza
  chiamate fallite. Non c'è ancora una storia del singolo nodo: si legge dal confronto.

- **R4 fatta** (8 dicembre 2026). Il pacchetto d'installazione (`crates/epm/src/pacchetto.rs`, `EPM_PACCHETTO`):
  `moduli/` (allineati a ogni avvio), `ruoli.json` (a ogni avvio quelli che mancano: un modulo dà permessi solo sulle
  sue collezioni, il pacchetto anche su quelle dell'ente e sulle risorse), `alberi.json` (i tipi d'albero, a ogni
  avvio; uno uguale non si riscrive), `calendario.json` e `installazione.json` (al primo avvio: le lingue prima dei
  moduli, che tengono le traduzioni solo nelle lingue del modello; poi l'ente e le fasi tipo per codice). I due
  pacchetti in `esempi/`: il Comune di Valdoria e Tessiture Lavagnino S.p.A. (in italiano e in inglese), coi 17 SDG.
  Le prove: `il_pacchetto_del_comune_si_installa` e `il_pacchetto_dell_azienda_si_installa` in `make test`; i giri
  end-to-end (`esempi/strumenti/giro.mjs` con lo scenario di ciascuno) con `make prove-esempi`, sul server della 8118
  e un database nuovo per pacchetto. Restano in italiano, con l'interfaccia in inglese: i titoli nei nodi degli alberi
  (l'API degli alberi non prende ancora `?lingua`), le etichette dei tipi d'albero e quelle del modulo dell'ente.

- **R5 fatta** (8 dicembre 2026). `strumenti/vm/`: `Dockerfile.binario` (binario statico musl con l'app dentro,
  Ordito come secondo contesto di build), `ordito-epm.service`, `epm.env.esempio` (con `EPM_PACCHETTO`),
  `nginx-epm.conf` (EPM su un nome suo; il prefisso di Tomcat rimanda alla radice), `verifica.sh` (il giro del
  Comune attraverso nginx, un riavvio, il piano che resta), `prova-vm.sh` (in contenitori) e `prova-vm-locale.sh`
  (senza Docker). Il runbook in `docs/deploy-vm.md`. Make: `binario-linux`, `binario-arm`, `prova-binario-linux`,
  `prova-vm`, `prova-vm-locale`. Verdi: `make prova-vm-locale` nell'ambiente di lavoro (nginx 1.24, binario release
  glibc); sul Mac con Docker `make binario-linux` (113 MB, linux/amd64), `make prova-binario-linux` (parte su
  `debian:trixie-slim` e `rockylinux:9` senza librerie aggiunte) e `make prova-vm` (nginx 1.27, il giro del Comune
  in 1,5 s, il riavvio). `make build-app` ricompila prima nucleo, che l'app legge dal suo `dist/`.

- **R6 fatta** (8 dicembre 2026). **La storia di un nodo**: `GET /api/piano/nodi/{nodo}/storia` (`crates/piano/src/
  storia.rs`) dà le revisioni che l'hanno toccato, dalla più recente, coi cambi di ciascuna: il nodo (padre col
  codice, ordine, chiusura), i campi e lo stato del suo elemento (dal registro, solo a chi legge la collezione), il
  peso, i suoi indicatori e i loro valori per periodo; una parte che nasce dice solo che è nata. La pagina
  `/piano/:albero/nodi/:nodo/storia`, dal nodo scelto nella programmazione. **Le lingue degli alberi**: `?lingua` su
  `GET /api/alberi/{id}` (i titoli dalla tabella nella lingua, con la principale dove la traduzione manca) e su
  `GET /api/alberi/tipi` (il tipo d'albero ha un blocco `traduzioni` per la sua etichetta; un codice che il modello
  non ha è un 400). Il modulo `ente` 1.2.0 ha le sue etichette in inglese; al primo avvio le lingue del pacchetto
  raccolgono le traduzioni dei moduli già installati (l'ente si allinea prima). Le pagine leggono gli alberi nella
  lingua dell'interfaccia, se il modello la ha (`lingua-dei-dati.ts`); gli stati dei valori ora si traducono. Prove:
  `il_piano_com_era` (la storia del nodo), `il_pacchetto_dell_azienda_si_installa` (le lingue), i giri dei due
  pacchetti; le pagine guardate in italiano e in inglese, desktop e telefono, senza chiamate fallite.

- **R7 fatta** (8 dicembre 2026). Crate `valutazione` (`ordito-valutazione`, tabelle `valutazione_modello`, `scheda`,
  `scheda_obiettivo`, `scheda_voce`). **Il modello di scheda** viene dal pacchetto (`valutazione.json`, allineato a ogni
  avvio come gli alberi; con le etichette tradotte): le parti coi pesi che fanno 100, gli **obiettivi** (nodi del piano
  che portano indicatori) e i **comportamenti** (voci su una scala). Una voce che ha già punteggi non si toglie (409).
  **La scheda** è di una persona, in un esercizio, con un valutatore (un'altra persona), una per persona e modello.
  Il flusso sta in `transita`: bozza (gli obiettivi coi pesi) → *assegna* → assegnata (i punteggi del valutatore) →
  *valuta* → valutata (il raggiungimento di ogni obiettivo e il punteggio si fissano; mancandone uno, 422) → *chiudi*
  (la presa visione del valutato, col commento) → chiusa; *riapri* col motivo torna da valutata ad assegnata. **Il
  punteggio**: degli obiettivi la media pesata dei raggiungimenti effettivi (con le forzature), dei comportamenti la
  media portata su 0–100, il totale per i pesi delle parti; prima della valutazione è provvisorio. **Chi**: la risorsa
  `_valutazione` (leggere le vede tutte; senza, ognuno le sue come valutato o valutatore; creare; modificare organizza
  come il valutatore, col profilo dell'esercizio); solo il valutatore dà i punteggi e valuta, solo il valutato prende
  visione; la scheda mostra i titoli dei suoi obiettivi a chi la legge. **Quando**: le fasi che aprono `_valutazione`
  (tranne la presa visione). Persone ed esercizi citati da una scheda non si eliminano (409). Ogni scrittura è un
  `Lavoro` con la storia della scheda intera. Le API: `/api/valutazione/modelli`, `/api/valutazione/schede` e
  `…/{id}/obiettivi`, `…/voci`, `…/assegna`, `…/valuta`, `…/riapri`, `…/chiudi`. I pacchetti d'esempio hanno un modello
  ciascuno, la fase «valutazione» nel primo trimestre dell'anno dopo e i permessi al ruolo che la organizza. Le pagine:
  `/valutazione` (le schede dell'esercizio e la scheda nuova) e `/valutazione/:scheda`.

- **R8 fatta** (8 dicembre 2026). Crate `rischi` (`ordito-rischi`, tabelle `rischi_matrice`, `rischio`,
  `rischio_riesame`, `rischio_misura`). **La matrice** viene dal pacchetto (`rischi.json`, allineata a ogni avvio; con le
  etichette tradotte): le scale di probabilità e impatto (da 2 a 10 livelli), le soglie dei livelli sul prodotto P×I
  (la prima da 1, crescenti), le categorie; non si accorcia sotto i valori usati né perde una categoria usata (409).
  **Il rischio** sta su un nodo aperto di un albero ed è del suo esercizio, col codice per esercizio (`R-001`), il
  titolo, la categoria, la valutazione **inerente** e un responsabile. **Il riesame** registra la valutazione
  **residua** con la nota, e la serie resta; l'**attuale** è la residua, o l'inerente prima del primo riesame. Chiudi
  e riapri vogliono il motivo; chiuso, non si riesamina e le misure non cambiano. **Le misure** hanno responsabile,
  scadenza e stato (da fare, in corso, fatta con la data, annullata); oltre la scadenza e non fatte sono scadute.
  **La mappa** conta i rischi aperti per cella e per livello, inerenti e attuali, e le misure scadute. **Chi**: la
  risorsa `_rischi` (leggere li vede tutti e la mappa; senza, ciascuno quelli di cui è responsabile, o di una misura;
  creare; modificare li gestisce, col profilo dell'esercizio); il responsabile del rischio lo gestisce senza il ruolo,
  quello di una misura ne cambia solo lo stato. **Quando**: le fasi che aprono `_rischi` (se nessuna la elenca,
  sempre). Persone ed esercizi citati non si eliminano (409). Ogni scrittura è un `Lavoro` con la storia del rischio e
  delle sue misure. Le funzioni sulle persone dell'utente stanno ora in `ordito-ente` (le usano valutazione e rischi).
  I pacchetti d'esempio hanno una matrice 5×5 a quattro livelli con le loro categorie, e `_rischi` nei ruoli. Le
  pagine: `/rischi` (la mappa, l'elenco, il rischio nuovo) e `/rischi/:rischio`.

- **R9 fatta** (8 dicembre 2026). Crate `emissioni` (`ordito-emissioni`, tabelle `emissioni_catalogo`,
  `emissioni_inventario`, `emissioni_dato`). **Il catalogo** viene dal pacchetto (`emissioni.json`, allineato a ogni
  avvio; etichette tradotte): le fonti con lo scope (1, 2, 3), la categoria per lo scope 3, l'unità del dato di
  attività e i **fattori per anno** (kg CO2e per unità, dall'anno in cui valgono, con la loro fonte). Un esercizio usa
  il fattore del suo anno; un catalogo nuovo non toglie una fonte coi dati e non cambia il fattore che un inventario
  chiuso usa (409). **I dati di attività**: fonte, quantità, struttura (un nodo aperto dell'esercizio) e mese se si
  sanno, nota. **L'inventario** dà i totali in t CO2e per scope, fonte, struttura e mese; una fonte senza fattore per
  l'anno resta fuori e si dice. Aperto si scrive; **chiuso** i dati sono fermi; si **riapre** col motivo. **Il
  riporto**: a inventario chiuso e completo, il totale o uno scope diventa il consuntivo (periodo 1) di un indicatore
  annuale dell'esercizio, con `ordito_piano::scrivi_valore_in` e quindi con tutte le regole del piano (calendario dei
  consuntivi, profilo, motivazione fuori target, stato del valore, arrotondamento ai decimali). **Chi**: la risorsa
  `_emissioni` (leggere, creare i dati, modificare per correggere, eliminare, chiudere, riaprire e riportare), col
  calendario (le fasi che aprono `_emissioni`) e il profilo. Un esercizio coi dati non si elimina. Ogni scrittura è un
  `Lavoro`. I pacchetti d'esempio hanno sei fonti ciascuno, coi fattori segnati come **valori dimostrativi** (non
  fattori ufficiali: un cliente mette i suoi). La pagina: `/emissioni`.

- **R10 fatta** (8 dicembre 2026). Crate `standard` (`ordito-standard`, tabelle `standard_catalogo`,
  `standard_risposta`). **Il catalogo** viene dal pacchetto (`standard.json`, allineato a ogni avvio; titoli tradotti):
  gli standard coi loro **requisiti** (codice, titolo, sezione, tipo quantitativo o qualitativo, unità, obbligatorio);
  un catalogo nuovo non toglie un requisito con risposte né ne cambia il tipo (409). **La risposta**, una per requisito
  ed esercizio: un quantitativo da un **indicatore** del piano dell'esercizio (il consuntivo dell'ultimo periodo
  validato; la pagina avvisa se l'unità non è quella dello standard) o dall'**inventario delle emissioni** (totale o
  uno scope, con `ordito_emissioni::totali_dell_esercizio`; provvisorio finché l'inventario è aperto); un qualitativo
  con un **testo**; ogni requisito si **omette** col motivo. Chi ha `promuovere` su `_standard` **approva**; una
  risposta riscritta torna da rivedere. **Il prospetto** dà per requisito la risposta, il valore e la copertura
  (coperto, omesso, senza valore, mancante, non richiesto), i conti e la percentuale degli obbligatori coperti od
  omessi. **Chi e quando**: la risorsa `_standard` col calendario e il profilo; un esercizio con risposte non si
  elimina. Ogni scrittura è un `Lavoro`. I pacchetti d'esempio hanno ciascuno uno standard **inventato e
  dimostrativo** (non il testo di standard reali: un cliente carica il suo). La pagina: `/standard`.

- **R11 fatta** (8 dicembre 2026). Crate `assistente` (`ordito-assistente`, tabella `assistente_richiesta`).
  Decisioni dell'8 dicembre 2026: **endpoint configurabile**, **i quattro compiti**, al modello **tutto ciò che
  l'utente vede**, **spento di default**. **Il fornitore** viene dall'ambiente: `EPM_AI_URL` (completo),
  `EPM_AI_MODELLO`, `EPM_AI_CHIAVE` (facoltativa), `EPM_AI_PROTOCOLLO` (`chat`, le chat completions dei server
  compatibili anche interni; `messages`, l'API Messages di Anthropic con `x-api-key` e `anthropic-version`
  `2026-10-21`), `EPM_AI_TIMEOUT_S`; senza URL o modello è spento (409, e le pagine non mostrano i comandi). Nel
  codice nessun fornitore è cablato; il trait `Fornitore` ha l'`Endpoint` HTTP e il `Finto` delle prove. **I
  compiti**: la motivazione di un consuntivo (`/api/assistente/motivazione`), la bozza della relazione di un albero
  (`…/relazione`), il testo di un requisito (`…/requisito`), una domanda libera (`…/domanda`). **Il contesto** lo
  costruisce il server con i permessi di chi chiede (il piano se legge alberi e piano, i titoli delle sole collezioni
  che legge, le emissioni e i rischi se li legge; le schede di valutazione mai), fra `<contesto>` e `</contesto>`
  come dati; oltre 120.000 caratteri si taglia e la risposta lo dice. **Niente si scrive da solo**: «Suggerisci» mette
  la proposta nella bozza (motivazione, testo del requisito) o in una bozza da copiare (relazione), e si salva coi
  comandi di sempre. **Chi**: `_assistente` (leggere), più le letture di ogni compito. **Il registro**: ogni richiesta
  (chi, compito, riferimento, modello, caratteri, esito, durata), mai i testi; lo leggono gli amministratori nella
  pagina `/assistente`, dove si fanno le domande. Il runbook e `epm.env.esempio` spiegano la configurazione. Nei
  pacchetti d'esempio `_assistente` ai ruoli che organizzano il piano; nel giro, spento senza endpoint, una risposta
  vera con un endpoint. Il prompt di sistema chiede di non inventare numeri e di dire che cosa manca.

## 8. Le prove che non si saltano

1. Ogni scrittura del prodotto passa da un `Lavoro` e lascia la sua revisione.
2. Ricostruzione: un nodo cambiato tre volte, `?alla=` dà i tre stati esatti.
3. Variazione: più proposte approvate insieme in una revisione con nome; se una fallisce, nessuna è applicata.
4. Il contenuto in vigore non cambia finché la proposta è aperta; respingere senza motivo è rifiutato.
5. Calendario: scrivere in una fase chiusa dà 409.
6. Nessun segreto nella storia.
7. `la_memoria_segue_i_cambi_fatti_da_fuori` di Ordito resta verde.
8. Le prove end-to-end dei due pacchetti d'esempio.

## 9. Fuori da questo piano

I moduli che il primo piano rimandava sono fatti: la valutazione individuale (R7), i rischi (R8), la carbon footprint
(R9), gli standard ESG (R10), l'assistente (R11). I prossimi si progettano qui, senza riprendere nulla dal codice di
Perform+.
