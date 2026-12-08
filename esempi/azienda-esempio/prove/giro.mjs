// giro.mjs — il giro end-to-end di Tessiture Lavagnino S.p.A. (inventata), da un database vuoto avviato col pacchetto:
//   EPM_URL=http://127.0.0.1:8118 EPM_PASSWORD=… node esempi/azienda-esempio/prove/giro.mjs
// Lo lancia `make prove-esempi`. Il giro sta in `esempi/strumenti/giro.mjs`; qui solo lo scenario, con l'inglese.
import { giro } from '../../strumenti/giro.mjs';

await giro({
  nome: 'Tessiture Lavagnino',
  ente: 'Tessiture Lavagnino S.p.A.',
  atto: 'Delibera del Consiglio di amministrazione del 12 marzo',
  titoli: {},
  standard: { codice: 'RSE', emissioni: 'RSE-E1', qualitativo: 'RSE-G1', indicatore: 'RSE-S1', omesso: 'RSE-E4' },
  emissioni: [['GAS', 180000], ['ELE', 2400000], ['TRASPORTI', 350000]],
  rischi: { categoria: 'FOR' },
  valutazione: { modello: 'responsabili' },
  validatore: { username: 'giulia', nome: 'Giulia', cognome: 'Lavagnino', ruolo: 'sostenibilita' },
  referente: { username: 'marco', nome: 'Marco', cognome: 'Serra', ruolo: 'referente_esg' },
  organigramma: { tipo: 'organigramma', scala: ['direzioni', 'funzioni'], nodi: [
    ['Direzione Produzione', ['Tintoria', 'Tessitura']],
    ['Direzione Risorse umane', ['Formazione', 'Sicurezza sul lavoro']],
    ['Direzione Amministrazione', ['Acquisti', 'Controllo di gestione']],
  ] },
  piano: { tipo: 'sostenibilita', scala: ['ambiti', 'obiettivi', 'iniziative'],
    primo: (_, i) => ({ pilastro: ['ambiente', 'sociale', 'governance'][i] }),
    nodi: [
      ['Ambiente', [['Meno acqua nella tintoria', 'Riciclo delle acque di lavaggio'], ['Energia da fonti rinnovabili', 'Fotovoltaico sul capannone']]],
      ['Persone', [['Più ore di formazione', 'Academy interna'], ['Zero infortuni', 'Audit di sicurezza trimestrali']]],
      ['Etica e catena di fornitura', [['Fornitori valutati sui criteri ESG', 'Questionario ai fornitori'], ['Trasparenza verso gli stakeholder', 'Bilancio di sostenibilità']]],
    ] },
  indicatori: ['Consumo d\'acqua per metro di tessuto', 'Avanzamento', 'Ore di formazione per addetto', 'Fornitori valutati'],
  nuovaAzione: 'Tessuti da fibre riciclate',
  inglese: { etichetta: 'Sustainability goals', titolo: 'Less water in the dyeing plant' },
});
