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
| Ente ed esercizio, organizzazione annuale storicizzata, persone e incarichi, profili per esercizio, calendario a fasi | — | **qui** (crate `ordito-ente`), o in Ordito se serve anche al CRM (da decidere in R1) |
| Albero del piano, indicatori, consuntivi | — | **qui** (crate `ordito-piano`) |

## 3. La struttura del repository

```
ordito-epm/
├── Cargo.toml          workspace; dipende da ordito-base e ordito-dati per path
│                       (../AI/NUCLEO/ordito/crates/…), poi per git con un tag
├── crates/
│   ├── ente/           ente, esercizio, organizzazione storicizzata, persone, profili, calendario
│   ├── piano/          motore del piano e indicatori
│   └── epm/            il binario del prodotto (come crates/cms di Ordito)
├── app/
│   └── programmazione/ l'app Nucleo; dichiara le librerie ordito-base-ui e ordito-dati-ui
├── esempi/
│   ├── comune-esempio/ pacchetto di un Comune inventato
│   └── azienda-esempio/ pacchetto di un'azienda inventata
├── strumenti/vm/       servizio systemd, nginx, .env d'esempio (dal piano di Ordito, parte C)
├── Makefile  compose.yaml  CLAUDE.md  PIANO.md
```

## 4. Il motore del piano: la decisione da prendere in R1

Due strade, da provare con un esperimento piccolo prima di scegliere:

- **A. I nodi sono elementi del motore dei dati.** Una collezione per livello (o una sola con il livello come
  campo), il padre come m2o. Campi estesi, versioni, flussi, registro e ricerca vengono gratis.
- **B. I nodi sono tabelle tipizzate** del crate `piano`, con i campi estesi in `jsonb`.

In entrambi i casi **gli indicatori e i valori sono tipizzati** nel crate `piano` (numeri, periodi, base, target,
consuntivo, scostamento calcolato secondo l'andamento, motivazione fuori target), con lo **stato sul valore**:
in lavorazione, proposto, validato, respinto; transizioni in un posto solo; motivo obbligatorio per respingere; un
valore validato riscritto torna in lavorazione. La consigliata è **A**, se l'esperimento mostra che l'albero di un
piano vero (qualche migliaio di nodi) si legge e si filtra con i tempi di oggi.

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
| **R1** | Crate `ente` (ente, esercizio, organizzazione storicizzata, persone, profili per esercizio, calendario a fasi che blocca la scrittura con un 409); l'esperimento di §4 e la decisione scritta in `PIANO.md` | prove su storicizzazione ripetuta e periodi che non si sovrappongono; scrivere in una fase chiusa dà 409 |
| **R2** | Crate `piano`: albero, indicatori, valori con il loro stato, consuntivazione; pagine Nucleo di programmazione e consuntivazione | un piano di cento nodi del Comune d'esempio si scrive, si consuntiva e si valida a schermo |
| **R3** | Variazione, relazione, forzature; pagine della storia e del confronto | le prove di §8 |
| **R4** | I due pacchetti d'esempio completi, ciascuno da un database vuoto | le loro prove end-to-end verdi |
| **R5** | Deploy su VM: binario Linux statico, systemd, nginx sulla porta di Tomcat, runbook (dalla parte C del piano di Ordito) | la prova in contenitore che fa il giro del runbook |

## Stato

- **R0 fatta** (7 dicembre 2026). Workspace con le librerie di Ordito per percorso, binario `ordito-epm` (schema
  `epm`, comandi della base e del motore dei dati, `contratto`), app `app/programmazione` creata con `nucleo nuova` e
  portata sul guscio di `ordito-base-ui` e `ordito-dati-ui` come il CRM, `Makefile`, `compose.yaml`. Porte: 8110,
  4220, 5440. La storia e il deploy su VM di Ordito (`PIANO-STORIA-E-DEPLOY.md`) sono già fatti; si parte senza
  aspettare `performplus-framework` (decisione del 7 dicembre 2026).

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

Valutazione individuale, standard ESG, carbon footprint, rischi, assistente AI: moduli successivi, da progettare
qui senza riprendere nulla dal codice di Perform+.
