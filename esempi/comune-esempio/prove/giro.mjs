// giro.mjs — il giro end-to-end del Comune di Valdoria (inventato), da un database vuoto avviato col pacchetto:
//   EPM_URL=http://127.0.0.1:8118 EPM_PASSWORD=… node esempi/comune-esempio/prove/giro.mjs
// Lo lancia `make prove-esempi`. Il giro sta in `esempi/strumenti/giro.mjs`; qui solo lo scenario.
import { giro } from '../../strumenti/giro.mjs';

await giro({
  nome: 'Comune di Valdoria',
  ente: 'Comune di Valdoria',
  atto: 'Delibera di Giunta n. 45',
  titoli: {},
  standard: { codice: 'BSE', emissioni: 'BSE-A1', qualitativo: 'BSE-G1', indicatore: 'BSE-S1', omesso: 'BSE-A3' },
  emissioni: [['GAS', 42000], ['ELE', 310000], ['AUTO', 12000]],
  rischi: { categoria: 'OPE' },
  valutazione: { modello: 'dirigenti' },
  validatore: { username: 'segretario', nome: 'Elena', cognome: 'Fabbri', ruolo: 'segretario' },
  referente: { username: 'referente', nome: 'Paolo', cognome: 'Morandi', ruolo: 'referente' },
  organigramma: { tipo: 'organigramma', scala: ['settori', 'uffici'], nodi: [
    ['Settore Servizi al cittadino', ['Ufficio Anagrafe', 'Ufficio Protocollo']],
    ['Settore Lavori pubblici', ['Ufficio Manutenzioni', 'Ufficio Ambiente']],
    ['Settore Servizi sociali', ['Ufficio Infanzia', 'Ufficio Anziani']],
  ] },
  piano: { tipo: 'piano', scala: ['strategici', 'operativi', 'azioni'],
    // Gli obiettivi strategici con il loro SDG: 16, 11, 3.
    primo: (sdg, i) => ({ sdg: [{ id: sdg[[15, 10, 2][i]].id }] }),
    nodi: [
      ['Una città semplice', [['Ridurre i tempi delle pratiche', 'Sportello unico digitale'], ['Più servizi in rete', 'Prenotazioni dell\'anagrafe']]],
      ['Una città sostenibile', [['Più raccolta differenziata', 'Isole ecologiche nei quartieri'], ['Meno consumi negli edifici pubblici', 'Illuminazione a LED']]],
      ['Una città che accoglie', [['Servizi per l\'infanzia', 'Posti al nido'], ['Sostegno agli anziani', 'Assistenza domiciliare']]],
    ] },
  indicatori: ['Tempo medio di risposta', 'Avanzamento', 'Pratiche online', 'Copertura del servizio'],
  nuovaAzione: 'Sportello unico per le imprese',
});
