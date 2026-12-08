# programmazione

App Nucleo. Il framework sta nella skill `nucleo` (`.claude/skills/nucleo/`): leggila prima della prima modifica.
Qui va solo ciò che è di questa app: il dominio, le rotte principali, il backend e come si avvia.

- Backend: `http://127.0.0.1:8110`, inoltrato da Vite su `/api`. Contratto OpenAPI: «nucleo.contract» nel `package.json`.
- Sviluppo: `npm run dev` (porta 4220). Dopo un cambio del contratto o dei componenti: `npm run gen`.
- Verifica: `npm run check`, finché non stampa «tutto a posto».

## Il dominio

- `src/features/piano/`: le pagine del piano. `/piano` (gli alberi), `/piano/:albero` (programmazione: nodi,
  indicatori, target), `/piano/:albero/consuntivi` (consuntivazione e validazione). Le API: `alberiApi`, `pianoApi`;
  gli elementi dei nodi con `elementiApi`. Le funzioni pure stanno in `piano.model.ts`.
- `/piano/:albero/variazioni`, `/piano/:albero/storia`, `/piano/:albero/relazione` (R3): le variazioni del piano, la
  storia col confronto fra revisioni, la relazione col raggiungimento e le forzature. Le funzioni pure in
  `variazioni.model.ts`.
- `/piano/:albero/nodi/:nodo/storia` (R6): la storia di un nodo, coi cambi di ogni revisione. Gli alberi si leggono
  nella lingua dell'interfaccia, se il modello la ha (`lingua-dei-dati.ts`).
- `/valutazione`, `/valutazione/:scheda` (R7, `src/features/valutazione/`): le schede della valutazione individuale e
  una scheda (obiettivi, punteggi, conto, comandi). Le API: `valutazioneApi`; le funzioni pure in
  `valutazione.model.ts`. Dal modulo del piano si prende solo ciò che esporta `features/piano/index.ts`.
- `/rischi`, `/rischi/:rischio` (R8, `src/features/rischi/`): il registro dei rischi con la mappa, e un rischio
  (riesami, misure, chiusura). Le API: `rischiApi`; le funzioni pure in `rischi.model.ts`.
- `/emissioni` (R9, `src/features/emissioni/`): l'inventario delle emissioni di un esercizio (totali, dati di attività,
  chiusura, riporto nel piano). Le API: `emissioniApi`; le funzioni pure in `emissioni.model.ts`.
- `/standard` (R10, `src/features/standard/`): il prospetto di copertura di uno standard in un esercizio (risposte,
  approvazione). Le API: `standardApi`; le funzioni pure in `standard.model.ts`.
- `/assistente` (R11, `src/features/assistente/`): le domande all'assistente e il registro per gli amministratori.
  Lo store `assistente` (da `features/assistente/index.ts`) dice se mostrare i comandi «Suggerisci» nelle pagine
  della consuntivazione, della relazione e del prospetto degli standard. Senza `EPM_AI_URL` e `EPM_AI_MODELLO` sul
  server l'assistente è spento.
- Un piano da guardare: il server avviato con `EPM_PACCHETTO=esempi/comune-esempio` su un database vuoto, poi
  `EPM_PASSWORD=… node esempi/comune-esempio/prove/giro.mjs` dalla radice (stampa l'indirizzo del piano).
