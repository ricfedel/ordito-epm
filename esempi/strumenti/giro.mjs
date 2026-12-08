// giro.mjs — il giro end-to-end comune ai pacchetti d'esempio (R4, PIANO.md §8.8), contro un binario avviato col
// pacchetto su un database vuoto. Ogni pacchetto lo chiama da `prove/giro.mjs` con il suo scenario: i nomi delle
// collezioni, degli alberi e dei ruoli, e i titoli. Controlla le risposte e gli stati; al primo errore si ferma con il
// passo, la chiamata e la risposta.
//
// Il giro: il pacchetto installato; utenti, persone e profili; l'esercizio col calendario preparato, poi le fasi
// spostate per il giro (prima la programmazione aperta, poi chiusa con le variazioni e il monitoraggio aperti);
// l'organigramma e il piano con indicatori e target; i consuntivi proposti, validati e respinti; un target diretto a
// programmazione chiusa (409); una variazione approvata in una revisione col nome e l'atto; una forzatura validata;
// la relazione, la storia e il confronto; con `scenario.valutazione`, la scheda del referente valutata e vista; con
// `scenario.rischi`, un rischio del referente riesaminato, trattato e chiuso; con `scenario.emissioni`, l'inventario
// dell'anno chiuso e il totale riportato nel piano; con `scenario.standard`, il prospetto di uno standard risposto e
// approvato; l'assistente, spento senza endpoint o con una risposta se c'è. Con
// `scenario.inglese`, anche il modello e un obiettivo in inglese (le traduzioni seguono il calendario come i dati: si
// scrivono a programmazione aperta).

const base = process.env.EPM_URL ?? 'http://127.0.0.1:8110';
const password = process.env.EPM_PASSWORD;
if (!password) throw new Error('manca EPM_PASSWORD, la password di admin');

let passo = '';
const chiamata = async (token, metodo, percorso, corpo, atteso = [200, 201, 204]) => {
  const r = await fetch(`${base}/api${percorso}`, {
    method: metodo,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const testo = await r.text();
  if (!atteso.includes(r.status)) throw new Error(`[${passo}] ${metodo} ${percorso}: ${r.status}, atteso ${atteso.join(' o ')}\n${testo}`);
  return testo ? JSON.parse(testo) : null;
};
const verifica = (cond, cosa) => {
  if (!cond) throw new Error(`[${passo}] ${cosa}`);
};
const giorno = (n) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

export async function giro(sc) {
  const t0 = Date.now();
  const entra = async (username, pw) => (await chiamata(null, 'POST', '/accesso/entrata', { username, password: pw })).token;
  passo = 'il pacchetto è installato';
  const admin = await entra('admin', password);
  const a = (m, p, c, atteso) => chiamata(admin, m, p, c, atteso);
  const modello = await a('GET', '/modello');
  for (const c of [...sc.organigramma.scala, ...sc.piano.scala, 'sdg', 'ente']) verifica(modello.collezioni.some((x) => x.nome === c), `manca la collezione ${c}`);
  const tipi = (await a('GET', '/alberi/tipi')).map((t) => t.nome);
  verifica(tipi.includes(sc.organigramma.tipo) && tipi.includes(sc.piano.tipo), `tipi d'albero: ${tipi}`);
  const ente = await a('GET', '/collezioni/ente/elementi');
  verifica(ente.righe.length === 1 && ente.righe[0].dati.denominazione === sc.ente, `l'ente: ${JSON.stringify(ente.righe)}`);
  const sdg = (await a('GET', '/collezioni/sdg/elementi?dimensione=50&ordina=numero')).righe;
  verifica(sdg.length === 17, 'i 17 SDG');

  passo = 'utenti, persone e profili';
  const anno = new Date().getFullYear() + 1;
  const pw = `giro-${Math.random().toString(36).slice(2)}-A1!`;
  const utente = async (username, nome, cognome, ruolo) => {
    const u = await a('POST', '/utenti', { username, nome, cognome, ruolo, password: pw });
    return { username, id: u.id, ruolo, persona: (await a('POST', '/collezioni/persone/elementi', { dati: { cognome, nome, utente: u.id } })).id };
  };
  const validatore = await utente(sc.validatore.username, sc.validatore.nome, sc.validatore.cognome, sc.validatore.ruolo);
  const referente = await utente(sc.referente.username, sc.referente.nome, sc.referente.cognome, sc.referente.ruolo);

  passo = 'l\'esercizio e il calendario';
  const es = (await a('POST', '/collezioni/esercizi/elementi', { dati: { anno } })).id;
  for (const u of [validatore, referente]) await a('POST', '/collezioni/profili/elementi', { dati: { persona: u.persona, esercizio: es, ruolo: u.ruolo } });
  await a('POST', `/elementi/${es}/azioni/prepara`, {});
  const fasi = Object.fromEntries((await a('GET', `/collezioni/fasi_esercizio/elementi?filtro=dell_esercizio=${es}&dimensione=50`)).righe.map((f) => [f.dati.codice, f]));
  for (const c of ['programmazione', 'variazioni', 'monitoraggio', 'consuntivazione', 'relazione']) verifica(fasi[c], `manca la fase ${c}`);
  verifica(fasi.programmazione.dati.collezioni.includes('_target'), 'la programmazione apre i target');
  const sposta = async (codice, dal, al) => a('PATCH', `/elementi/${fasi[codice].id}`, { dati: { dal: giorno(dal), al: giorno(al) } });
  await sposta('programmazione', -10, 10);
  for (const c of ['variazioni', 'monitoraggio', 'consuntivazione', 'relazione']) await sposta(c, 30, 40);

  passo = 'l\'organigramma';
  const titolo = (c) => sc.titoli[c] ?? 'titolo';
  const nodo = async (albero, collezione, testo, padre = null, altri = {}) => {
    const e = await a('POST', `/collezioni/${collezione}/elementi`, { dati: { [titolo(collezione)]: testo, esercizio: es, ...altri } });
    return { id: (await a('POST', `/alberi/${albero}/nodi`, { elemento: e.id, padre })).id, elemento: e.id };
  };
  const org = (await a('POST', '/alberi', { tipo: sc.organigramma.tipo, esercizio: es })).id;
  const strutture = [];
  for (const [testo, figli] of sc.organigramma.nodi) {
    const n = await nodo(org, sc.organigramma.scala[0], testo);
    const sotto = [];
    for (const f of figli) sotto.push(await nodo(org, sc.organigramma.scala[1], f, n.id));
    strutture.push({ ...n, sotto });
  }

  passo = 'il piano, gli indicatori e i target';
  const piano = (await a('POST', '/alberi', { tipo: sc.piano.tipo, esercizio: es })).id;
  const [c1, c2, c3] = sc.piano.scala;
  const indicatori = [];
  let k = 0;
  for (const [i, [testo, operativi]] of sc.piano.nodi.entries()) {
    const s = await nodo(piano, c1, testo, null, sc.piano.primo?.(sdg, i) ?? {});
    for (const [j, [to, azione]] of operativi.entries()) {
      const st = strutture[(i + j) % strutture.length];
      const o = await nodo(piano, c2, to, s.id, { struttura: st.elemento });
      const az = await nodo(piano, c3, azione, o.id, { struttura: st.sotto[0].elemento });
      for (const [n, andamento, periodicita] of [[o, 'decrescente', 'semestrale'], [az, 'crescente', 'annuale']]) {
        const ind = await a('POST', `/piano/nodi/${n.id}/indicatori`, { nome: sc.indicatori[k++ % sc.indicatori.length], andamento, periodicita, unita: andamento === 'crescente' ? '%' : 'giorni' });
        for (const v of ind.valori) await a('PUT', `/piano/indicatori/${ind.id}/valori/${v.periodo}`, { target: andamento === 'crescente' ? 80 : 30 });
        indicatori.push({ ...ind, nodo: n.id, validazione: ind.validazione });
      }
    }
  }
  const letto = await a('GET', `/alberi/${piano}`);
  verifica(letto.nodi.length === sc.piano.nodi.reduce((t, [, o]) => t + 1 + o.length * 2, 0), `i nodi del piano: ${letto.nodi.length}`);

  // Con l'inglese, il modello e un obiettivo nella seconda lingua: mentre la programmazione è aperta.
  if (sc.inglese) {
    passo = 'in inglese';
    const operativo = letto.nodi.find((n) => n.collezione === c2);
    const en = await a('GET', '/modello?lingua=en');
    const c = en.collezioni.find((x) => x.nome === c2);
    verifica(c.etichetta === sc.inglese.etichetta, `l'etichetta in inglese: ${c.etichetta}`);
    await a('PUT', `/elementi/${operativo.elemento}/traduzioni`, { testi: { en: { [titolo(c2)]: sc.inglese.titolo } } });
    const inEn = await a('GET', `/elementi/${operativo.elemento}?lingua=en`);
    verifica(inEn.dati[titolo(c2)] === sc.inglese.titolo, `il titolo in inglese: ${inEn.dati[titolo(c2)]}`);
    // R6: l'albero e i tipi in inglese.
    const alberoEn = await a('GET', `/alberi/${piano}?lingua=en`);
    const nodoEn = alberoEn.nodi.find((n) => n.id === operativo.id);
    verifica(nodoEn.titolo === sc.inglese.titolo, `il titolo del nodo in inglese: ${nodoEn.titolo}`);
    const tipoEn = (await a('GET', '/alberi/tipi?lingua=en')).find((t) => t.nome === sc.piano.tipo);
    verifica(tipoEn.etichetta !== (await a('GET', '/alberi/tipi')).find((t) => t.nome === sc.piano.tipo).etichetta, `il tipo d'albero in inglese: ${tipoEn.etichetta}`);
  }

  // R6: la storia di un nodo operativo: è nato, col suo indicatore e i target.
  passo = 'la storia di un nodo';
  const osservato = letto.nodi.find((n) => n.collezione === c2);
  const storia = await a('GET', `/piano/nodi/${osservato.id}/storia`);
  const cambi = storia.revisioni.flatMap((r) => r.cambi);
  verifica(cambi.some((c) => c.parte === 'nodo' && c.campo === 'nato'), 'la storia dice il nodo nato');
  verifica(cambi.some((c) => c.parte === 'indicatore' && c.campo === 'nato'), 'la storia dice l\'indicatore nato');
  verifica(cambi.some((c) => c.parte === 'valore' && c.campo === 'target'), 'la storia dice i target');

  passo = 'chiusa la programmazione, i target non si scrivono più';
  await sposta('programmazione', -40, -1);
  await sposta('variazioni', -1, 30);
  await sposta('monitoraggio', -1, 30);
  const conValidazione = indicatori.filter((i) => i.validazione);
  const senza = indicatori.filter((i) => !i.validazione);
  await a('PUT', `/piano/indicatori/${conValidazione[0].id}/valori/1`, { target: 25 }, [409]);

  passo = 'i consuntivi: proposti, validati, respinti';
  const ref = await entra(referente.username, pw);
  const val = await entra(validatore.username, pw);
  const r = (m, p, c, atteso) => chiamata(ref, m, p, c, atteso);
  const v = (m, p, c, atteso) => chiamata(val, m, p, c, atteso);
  for (const [i, ind] of conValidazione.entries()) {
    const consuntivo = i % 2 ? 36 : 28;
    await r('PUT', `/piano/indicatori/${ind.id}/valori/1`, { target: 30, consuntivo, ...(consuntivo > 30 ? { motivazione: 'Organico ridotto nel semestre' } : {}) });
    await r('POST', `/piano/indicatori/${ind.id}/valori/1/proponi`, {});
  }
  await r('POST', `/piano/indicatori/${conValidazione[0].id}/valori/1/valida`, {}, [403, 422]);
  for (const ind of conValidazione.slice(0, -1)) await v('POST', `/piano/indicatori/${ind.id}/valori/1/valida`, {});
  const ultimo = conValidazione.at(-1);
  await v('POST', `/piano/indicatori/${ultimo.id}/valori/1/respingi`, {}, [400, 422]);
  const respinto = await v('POST', `/piano/indicatori/${ultimo.id}/valori/1/respingi`, { motivo: 'Manca il dato di dicembre' });
  verifica(respinto.valori[0].stato === 'respinto', `respinto: ${respinto.valori[0].stato}`);
  for (const ind of senza) await r('PUT', `/piano/indicatori/${ind.id}/valori/1`, { target: 80, consuntivo: 72, motivazione: 'Avvio ritardato' });

  passo = 'una variazione approvata';
  const nomeVar = `Variazione 1 al piano ${anno}`;
  const variazione = await v('POST', `/piano/alberi/${piano}/variazioni`, { nome: nomeVar, atto: sc.atto });
  const operativo = letto.nodi.find((n) => n.collezione === c2);
  let pv = await v('POST', `/piano/variazioni/${variazione.id}/proposte`, { tipo: 'nodo_nuovo', collezione: c3, padre: operativo.id, dati: { [titolo(c3)]: sc.nuovaAzione } });
  const nuova = pv.proposte.at(-1).id;
  await v('POST', `/piano/variazioni/${variazione.id}/proposte`, { tipo: 'indicatore_nuovo', bersaglio: nuova, indicatore: { nome: sc.indicatori[0], andamento: 'crescente', periodicita: 'annuale' } });
  pv = await v('POST', `/piano/variazioni/${variazione.id}/proposte`, { tipo: 'target', bersaglio: conValidazione[0].id, periodo: 2, target: 25 });
  verifica(pv.proposte.length === 3, 'tre proposte');
  const approvata = await v('POST', `/piano/variazioni/${variazione.id}/approva`);
  verifica(approvata.stato === 'approvata' && approvata.revisione, `approvata: ${approvata.stato}`);
  const rev = await a('GET', `/storia/revisioni?nome=${encodeURIComponent(nomeVar)}`);
  verifica(rev[0]?.revisione === approvata.revisione && rev[0].atto === sc.atto, `la revisione col nome: ${JSON.stringify(rev[0])}`);

  passo = 'una forzatura validata';
  const f = await r('POST', '/piano/forzature', { nodo: operativo.id, raggiungimento: 95, motivo: 'Il ritardo dipende da un fornitore esterno' });
  await v('POST', `/piano/forzature/${f.id}/valida`);
  const ragg = await a('GET', `/piano/alberi/${piano}/raggiungimento`);
  verifica(ragg.nodi.find((n) => n.nodo === operativo.id)?.effettivo === 95, 'la forzatura vale');

  passo = 'la relazione, la storia e il confronto';
  const relazione = await a('GET', `/piano/alberi/${piano}/relazione`);
  verifica(relazione.piano.nodi.length === letto.nodi.length + 1, `la relazione ha anche l'azione della variazione: ${relazione.piano.nodi.length}`);
  const revisioni = await a('GET', `/piano/alberi/${piano}/revisioni`);
  const confronto = await a('GET', `/piano/alberi/${piano}/confronto?da=${revisioni.at(-1).revisione}&a=${revisioni[0].revisione}`);
  verifica(confronto.nodi.some((n) => n.titolo === sc.nuovaAzione && n.cambio === 'nato'), 'il confronto vede l\'azione nata');

  // R7: la valutazione individuale del referente, fatta dal validatore, con la fase della valutazione aperta.
  if (sc.valutazione) {
    passo = 'la valutazione individuale';
    verifica(fasi.valutazione, 'manca la fase della valutazione');
    await sposta('valutazione', -1, 30);
    const modelloScheda = (await a('GET', '/valutazione/modelli')).find((m) => m.nome === sc.valutazione.modello);
    verifica(modelloScheda, `manca il modello di scheda ${sc.valutazione.modello}`);
    let scheda = await v('POST', '/valutazione/schede', { modello: modelloScheda.nome, esercizio: es, persona: referente.persona, valutatore: validatore.persona });
    const azione = senza[0].nodo;
    scheda = await v('PUT', `/valutazione/schede/${scheda.id}/obiettivi`, [{ nodo: operativo.id, peso: 2 }, { nodo: azione, peso: 1 }]);
    scheda = await v('POST', `/valutazione/schede/${scheda.id}/assegna`, {});
    const voci = modelloScheda.parti.find((p) => p.tipo === 'comportamenti');
    scheda = await v('PUT', `/valutazione/schede/${scheda.id}/voci`, voci.voci.map((x) => ({ codice: x.codice, punteggio: voci.scala.max })));
    scheda = await v('POST', `/valutazione/schede/${scheda.id}/valuta`, { nota: 'Obiettivi raggiunti quasi del tutto' });
    const atteso = Math.round(scheda.parti.reduce((t, p) => t + p.punteggio * p.peso / 100, 0) * 10) / 10;
    verifica(scheda.stato === 'valutata' && scheda.punteggio === atteso && !scheda.provvisorio, `la scheda valutata: ${scheda.stato} ${scheda.punteggio} (atteso ${atteso})`);
    verifica(scheda.obiettivi.find((o) => o.nodo === operativo.id)?.raggiungimento === 95, 'l\'obiettivo forzato vale 95');
    const mie = await r('GET', `/valutazione/schede?esercizio=${es}`);
    verifica(mie.length === 1 && mie[0].id === scheda.id, `il referente vede la sua scheda: ${mie.length}`);
    await r('PUT', `/valutazione/schede/${scheda.id}/voci`, [], [403, 422]);
    const vista = await r('POST', `/valutazione/schede/${scheda.id}/chiudi`, { commento: 'Presa visione' });
    verifica(vista.stato === 'chiusa', `presa visione: ${vista.stato}`);
  }

  // R8: un rischio sull'obiettivo operativo, col referente responsabile: la misura, il riesame, la mappa, la chiusura.
  if (sc.rischi) {
    passo = 'il registro dei rischi';
    let rischio = await v('POST', '/rischi', { nodo: operativo.id, titolo: 'Ritardi nelle forniture', categoria: sc.rischi.categoria, probabilita: 4, impatto: 4, responsabile: referente.persona });
    verifica(rischio.codice === 'R-001' && rischio.inerente.punteggio === 16, `il rischio: ${rischio.codice} ${rischio.inerente.punteggio}`);
    rischio = await r('POST', `/rischi/${rischio.id}/misure`, { descrizione: 'Un secondo fornitore qualificato', scadenza: giorno(30) });
    rischio = await r('POST', `/rischi/${rischio.id}/riesame`, { probabilita: 2, impatto: 3, nota: 'Il secondo fornitore riduce la dipendenza' });
    verifica(rischio.residuo?.punteggio === 6 && rischio.riesami.length === 1, `il riesame: ${JSON.stringify(rischio.residuo)}`);
    rischio = await r('PATCH', `/rischi/misure/${rischio.misure[0].id}`, { stato: 'fatta' });
    verifica(rischio.misure[0].stato === 'fatta' && rischio.misure[0].fattaIl, 'la misura fatta');
    const mappaRischi = await a('GET', `/rischi/mappa?esercizio=${es}`);
    verifica(mappaRischi.aperti === 1 && mappaRischi.celle.find((c) => c.probabilita === 2 && c.impatto === 3)?.attuali === 1, `la mappa: ${mappaRischi.aperti}`);
    await r('POST', `/rischi/${rischio.id}/chiudi`, {}, [400]);
    const chiuso = await v('POST', `/rischi/${rischio.id}/chiudi`, { motivo: 'Il secondo fornitore è operativo' });
    verifica(chiuso.stato === 'chiuso', `chiuso: ${chiuso.stato}`);
  }

  // R9: l'inventario delle emissioni dell'anno, chiuso, col totale riportato nel consuntivo di un'azione annuale.
  if (sc.emissioni) {
    passo = 'l\'inventario delle emissioni';
    const catalogo = await a('GET', '/emissioni/catalogo');
    let inv;
    for (const [fonte, quantita] of sc.emissioni) {
      verifica(catalogo.fonti.some((f) => f.codice === fonte), `manca la fonte ${fonte}`);
      inv = await r('POST', `/emissioni/inventari/${es}/dati`, { fonte, quantita, struttura: strutture[0].id });
    }
    verifica(inv.tCo2e > 0 && inv.senzaFattore.length === 0 && inv.dati.length === sc.emissioni.length, `l'inventario: ${inv.tCo2e} t`);
    const atteso = Math.round(sc.emissioni.reduce((t, [fonte, q]) => t + q * catalogo.fonti.find((f) => f.codice === fonte).fattori.filter((x) => x.dalAnno <= anno).at(-1).kgCo2e, 0)) / 1000;
    verifica(Math.abs(inv.tCo2e - atteso) < 0.001, `il totale: ${inv.tCo2e}, atteso ${atteso}`);
    await r('POST', `/emissioni/inventari/${es}/chiudi`, undefined, [403]);
    inv = await v('POST', `/emissioni/inventari/${es}/chiudi`);
    verifica(inv.stato === 'chiuso', `chiuso: ${inv.stato}`);
    await r('POST', `/emissioni/inventari/${es}/dati`, { fonte: sc.emissioni[0][0], quantita: 1 }, [409]);
    const annuale = senza[1];
    const riportato = await v('POST', `/emissioni/inventari/${es}/riporta`, { indicatore: annuale.id, misura: 'totale', motivazione: 'Il totale dell\'inventario delle emissioni' });
    verifica(riportato.consuntivo === Math.round(inv.tCo2e), `il riporto: ${riportato.consuntivo}`);
  }

  // R10: il prospetto di uno standard: le emissioni dall'inventario, un indicatore, un testo, un'omissione; approvate.
  if (sc.standard) {
    passo = 'il prospetto dello standard';
    const st = sc.standard;
    const risposta = (requisito, x) => v('PUT', '/standard/risposte', { esercizio: es, standard: st.codice, requisito, ...x });
    await risposta(st.emissioni, { fonte: 'emissioni', misura: 'totale' });
    await risposta(st.indicatore, { fonte: 'indicatore', indicatore: senza[1].id });
    await risposta(st.qualitativo, { fonte: 'testo', testo: 'Il piano e la relazione sono adottati dall\'organo di vertice.' });
    let p = await risposta(st.omesso, { fonte: 'omesso', testo: 'Il dato si raccoglie dal prossimo anno' });
    const riga = (q) => p.righe.find((x) => x.requisito === q);
    verifica(riga(st.emissioni).copertura === 'coperto' && riga(st.emissioni).risposta.valore > 0, `le emissioni nel prospetto: ${JSON.stringify(riga(st.emissioni).risposta)}`);
    verifica(riga(st.omesso).copertura === 'omesso', 'l\'omissione');
    for (const x of p.righe.filter((x) => x.risposta)) p = await v('POST', `/standard/risposte/${x.risposta.id}/approva`);
    verifica(p.conti.approvati === 4 && p.conti.coperti + p.conti.omessi >= 4, `i conti: ${JSON.stringify(p.conti)}`);
  }

  // R11: senza endpoint (come in `make prove-esempi`) l'assistente è spento e lo dice; con un endpoint, risponde.
  passo = 'l\'assistente';
  const assistente = await v('GET', '/assistente');
  if (assistente.acceso) {
    const risposta = await v('POST', '/assistente/domanda', { esercizio: es, domanda: 'Come va il piano?' });
    verifica(risposta.testo && risposta.modello === assistente.modello, `la risposta: ${JSON.stringify(risposta)}`);
  } else {
    verifica(!assistente.puoi, `l'assistente: ${JSON.stringify(assistente)}`);
    await v('POST', '/assistente/domanda', { esercizio: es, domanda: 'Come va il piano?' }, [409]);
  }

  console.log(`${sc.nome}: giro end-to-end verde in ${((Date.now() - t0) / 1000).toFixed(1)} s (${letto.nodi.length + 1} nodi, ${indicatori.length} indicatori, revisione ${approvata.revisione}); il piano: /piano/${piano}`);
  return { piano, organigramma: org, esercizio: es };
}
