// Un piano d'esempio per guardare le pagine: il Comune di Valdoria (inventato), esercizio 2027, un piano della
// performance con 3 obiettivi strategici, 6 operativi e 12 azioni, indicatori con target e qualche consuntivo in ogni
// stato. Si lancia su un database di sviluppo, una volta:
//   EPM_URL=http://127.0.0.1:8110 EPM_UTENTE=admin EPM_PASSWORD=… node prove/comune-esempio.mjs
// Stampa l'id dell'albero, per aprire /piano/<id> e /piano/<id>/consuntivi.

const base = process.env.EPM_URL ?? 'http://127.0.0.1:8110';
let token = '';
const chiama = async (metodo, percorso, corpo) => {
  const r = await fetch(`${base}/api${percorso}`, {
    method: metodo,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const testo = await r.text();
  if (!r.ok) throw new Error(`${metodo} ${percorso}: ${r.status} ${testo}`);
  return testo ? JSON.parse(testo) : null;
};

token = (await chiama('POST', '/accesso/entrata', { username: process.env.EPM_UTENTE ?? 'admin', password: process.env.EPM_PASSWORD })).token;

const collezione = (nome, etichetta, singolare) => ({ nome, etichetta, singolare, icona: 'flag', cartella: 'programmazione', campi: [
  { nome: 'titolo', tipo: 'stringa', etichetta: 'Titolo', obbligatorio: true },
  { nome: 'esercizio', tipo: 'm2o', etichetta: 'Esercizio', collezione: 'esercizi' } ] });
await chiama('PUT', '/moduli/programmazione', { nome: 'programmazione', versione: '1.0.0', etichetta: 'Programmazione', dipende: { ente: '^1.0' },
  modello: { cartelle: [{ nome: 'programmazione', etichetta: 'Programmazione', icona: 'flag', ordine: 2 }], collezioni: [
    collezione('strategici', 'Obiettivi strategici', 'Obiettivo strategico'),
    collezione('operativi', 'Obiettivi operativi', 'Obiettivo operativo'),
    collezione('azioni', 'Azioni', 'Azione')] } });
await chiama('PUT', '/alberi/tipi/piano', { nome: 'piano', etichetta: 'Piano della performance', scala: [
  { collezione: 'strategici', gradino: 1, riporta: ['titolo'] },
  { collezione: 'operativi', gradino: 2, riporta: ['titolo'], indicatori: true, validazione: true },
  { collezione: 'azioni', gradino: 3, riporta: ['titolo'], indicatori: true }] });

const esercizi = await chiama('GET', '/collezioni/esercizi/elementi?filtro=anno=2027');
const esercizio = esercizi.righe[0]?.id ?? (await chiama('POST', '/collezioni/esercizi/elementi', { dati: { anno: 2027 } })).id;
const albero = (await chiama('POST', '/alberi', { tipo: 'piano', esercizio })).id;
const nodo = async (c, titolo, padre) => {
  const e = await chiama('POST', `/collezioni/${c}/elementi`, { dati: { titolo, esercizio } });
  return (await chiama('POST', `/alberi/${albero}/nodi`, { elemento: e.id, padre })).id;
};

const piano = [
  ['Una città semplice', [['Ridurre i tempi delle pratiche', ['Sportello unico digitale', 'Moduli online per l\'edilizia']],
    ['Più servizi in rete', ['Pagamenti con pagoPA', 'Prenotazioni dell\'anagrafe']]]],
  ['Una città sostenibile', [['Più raccolta differenziata', ['Isole ecologiche nei quartieri', 'Campagna nelle scuole']],
    ['Meno consumi negli edifici pubblici', ['Illuminazione a LED', 'Caldaie a condensazione']]]],
  ['Una città che accoglie', [['Servizi per l\'infanzia', ['Posti al nido', 'Centri estivi']],
    ['Sostegno agli anziani', ['Assistenza domiciliare', 'Trasporto sociale']]]],
];
let n = 0;
for (const [strategico, operativi] of piano) {
  const s = await nodo('strategici', strategico, null);
  for (const [operativo, azioni] of operativi) {
    const o = await nodo('operativi', operativo, s);
    const i = await chiama('POST', `/piano/nodi/${o}/indicatori`, { nome: 'Tempo medio', unita: 'giorni', andamento: 'decrescente', periodicita: 'semestrale', decimali: 1, base: 30 });
    await chiama('PUT', `/piano/indicatori/${i.id}/valori/1`, { target: 25, consuntivo: n % 2 ? 27.5 : 24, motivazione: n % 2 ? 'Due mesi con personale ridotto' : null });
    await chiama('PUT', `/piano/indicatori/${i.id}/valori/2`, { target: 22 });
    if (n % 3 !== 2) await chiama('POST', `/piano/indicatori/${i.id}/valori/1/proponi`, {});
    if (n % 3 === 0) await chiama('POST', `/piano/indicatori/${i.id}/valori/1/valida`, {});
    n += 1;
    for (const azione of azioni) {
      const a = await nodo('azioni', azione, o);
      const j = await chiama('POST', `/piano/nodi/${a}/indicatori`, { nome: 'Avanzamento', unita: '%', andamento: 'crescente', periodicita: 'annuale' });
      await chiama('PUT', `/piano/indicatori/${j.id}/valori/1`, { target: 100 });
    }
  }
}
console.log(albero);
