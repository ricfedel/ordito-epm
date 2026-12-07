# Ordito EPM (ordito-epm)

**EPM** (*Enterprise Performance Management*): pianifica gli obiettivi, misura gli indicatori, rendiconta i
risultati, per enti pubblici e aziende. Lo stesso disegno di `performplus-framework` (un core, un pacchetto per cliente) rifatto **in Rust su Ordito e
con il frontend Nucleo**, per altri clienti. È un prodotto di Ordito, come il CMS e il CRM: usa le sue librerie
(`ordito-base`, `ordito-dati`, `ordito-base-ui`, `ordito-dati-ui`) e aggiunge il motore del piano.

Si comincia **dopo** `performplus-framework` (F3 almeno), e dopo che in Ordito è fatto
`/Volumes/T7/progetti/AI/NUCLEO/ordito/PIANO-STORIA-E-DEPLOY.md`. Prima di lavorare leggere `PIANO.md`, poi
`CLAUDE.md` e `ORDITO-SPEC.md` di Ordito, e la skill `nucleo`.

## Regole vincolanti

1. **Niente dai repository Perform+ e da performplus-framework.** Sono di Fincons. Da lì non si copia codice,
   schema, testo, nome di tabella o dato di cliente. Si riprendono solo i concetti scritti in `PIANO.md`; gli
   esempi usano enti e aziende inventati.
2. **Il core non nomina mai un cliente**: ciò che non si esprime nel pacchetto o in un modulo è un difetto.
3. **La storia la scrive l'applicazione** nella transazione, con l'unità di lavoro (`Lavoro`) di Ordito.
   **I trigger servono solo ad avvisare** (`base.avvisa`): non scrivono dati e non contengono logica.
4. **Ciò che serve anche al CMS e al CRM va in Ordito**, non qui: qui resta solo ciò che è del piano. Una modifica a
   `ordito-base` o `ordito-dati` si fa nel repository di Ordito, con le sue prove.
5. **Solo PostgreSQL.** sqlx non supporta Oracle: un cliente su Oracle non è un cliente di questo prodotto.
6. **Il contratto prima del codice**: utoipa, nomi degli schemi unici (la prova di Ordito), `nucleo gen`.
7. **Compilazione**: la cartella di compilazione sta fuori dal T7 (`CARGO_TARGET_DIR`), come in Ordito. Il T7 è
   stato rifatto a novembre 2026 e non crea più i file `._*`; se ne compaiono (una copia da un altro disco),
   `find . -name '._*' -delete`.
8. **Porte**: da fissare in R0, diverse da quelle di Ordito (5438, 8095, 4207, 4208) e di Perform+. I proxy puntano
   a `127.0.0.1`, mai a `localhost`.
9. Commit solo su richiesta; push mai di iniziativa.
