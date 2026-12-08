# I pacchetti d'esempio

Due installazioni inventate di Ordito EPM, ciascuna un pacchetto d'installazione (`PIANO.md` §5) che il binario
carica con `EPM_PACCHETTO=<cartella>`:

- `comune-esempio/`: il **Comune di Valdoria**, col piano della performance. Organigramma di settori e uffici; piano di
  obiettivi strategici (con gli SDG), operativi (col settore responsabile, indicatori e validazione) e azioni (con
  l'ufficio). Ruoli: segretario generale (valida), dirigente, referente del controllo di gestione.
- `azienda-esempio/`: **Tessiture Lavagnino S.p.A.**, col piano di sostenibilità. Organigramma di direzioni e funzioni;
  piano di ambiti ESG, obiettivi (con la direzione responsabile, gli SDG, indicatori e validazione) e iniziative. Ruoli:
  responsabile della sostenibilità (valida), referente ESG. Dati e modello in italiano e in inglese.

Ogni pacchetto ha:

| File | Contenuto | Quando vale |
| --- | --- | --- |
| `moduli/` | I moduli del motore: collezioni, contenuti (i 17 SDG dell'Agenda 2030), traduzioni delle etichette | a ogni avvio |
| `ruoli.json` | I ruoli, anche sulle collezioni dell'ente e sulle risorse `_alberi` e `_piano` | a ogni avvio, solo quelli che mancano |
| `alberi.json` | I tipi d'albero con la loro scala | a ogni avvio |
| `calendario.json` | Le fasi tipo, per codice | al primo avvio |
| `installazione.json` | Nome, lingue, dati dell'ente | al primo avvio |
| `prove/giro.mjs` | Lo scenario del giro end-to-end (`strumenti/giro.mjs`) | `make prove-esempi` |

Il giro parte da un database vuoto: utenti, persone e profili, l'esercizio col calendario, l'organigramma, il piano con
indicatori e target, i consuntivi proposti, validati e respinti, un target rifiutato a programmazione chiusa, una
variazione approvata col nome e l'atto, una forzatura validata, la relazione, la storia e il confronto. `make
prove-esempi` lo lancia per tutti e due, ciascuno su un database nuovo che poi toglie, col server sulla 8118.

Gli enti, le aziende, le persone e i numeri sono inventati.
