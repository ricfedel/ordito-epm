# programmazione

App Nucleo. Il framework sta nella skill `nucleo` (`.claude/skills/nucleo/`): leggila prima della prima modifica.
Qui va solo ciò che è di questa app: il dominio, le rotte principali, il backend e come si avvia.

- Backend: `http://127.0.0.1:8110`, inoltrato da Vite su `/api`. Contratto OpenAPI: «nucleo.contract» nel `package.json`.
- Sviluppo: `npm run dev` (porta 4220). Dopo un cambio del contratto o dei componenti: `npm run gen`.
- Verifica: `npm run check`, finché non stampa «tutto a posto».
