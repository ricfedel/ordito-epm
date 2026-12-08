// consuntivazione-piano.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { alberiApi, assistenteApi, pianoApi, type IndicatoreDelPiano, type ValoreDelPeriodo } from '@gen/api';
import ConsuntivazionePiano, * as pagina from './consuntivazione-piano';

vi.mock('@gen/api');

const valore = (periodo: number, stato: ValoreDelPeriodo['stato']): ValoreDelPeriodo => ({
  periodo, etichetta: `${periodo}° semestre`, target: 25, consuntivo: 27, scostamento: -2, fuoriTarget: true, motivazione: 'Personale', stato, motivo: null,
});
const indicatore: IndicatoreDelPiano = {
  id: 'i1', nodo: 'n1', codice: 'I1', nome: 'Tempi medi', unita: 'giorni', andamento: 'decrescente', periodicita: 'semestrale',
  decimali: 0, base: 30, tolleranza: 0, peso: 1, ordine: 1, chiuso: false, validazione: true, valori: [valore(1, 'proposto'), valore(2, 'in_lavorazione')],
};
const leggi = () => {
  vi.mocked(alberiApi.alberiLeggi).mockResolvedValue({ albero: { id: 'a1', tipo: 'piano', esercizio: 'e27', nodi: 1 },
    nodi: [{ id: 'n1', padre: null, elemento: 'e1', collezione: 'operativi', titolo: 'Ridurre i tempi', codice: '0001', posizione: '001', profondita: 0, ordine: 1, chiusoIl: null }] });
  vi.mocked(pianoApi.pianoDellAlbero).mockResolvedValue([indicatore]);
};

describe('consuntivazione-piano', () => {
  it('una riga per periodo, coi comandi che lo stato ammette', async () => {
    leggi();
    const el = await mount(ConsuntivazionePiano, { albero: 'a1' });
    const righe = [...el.querySelectorAll('tbody tr')];
    expect(righe).toHaveLength(2);
    expect([...righe[0]!.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Valida', 'Respingi']);
    expect([...righe[1]!.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Proponi']);
    expect(righe[0]!.querySelector('.fuori')!.textContent).toBe('-2');
  });

  it('filtra: solo lo stato scelto, i conteggi su tutte', async () => {
    leggi();
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.carica(c);
    pagina.actions.filtra(c, 'proposto');
    expect(c.s.righe.get().map((r) => r.chiave)).toEqual(['i1:1']);
    expect(c.s.conteggi.get().in_lavorazione).toBe(1);
  });

  it('salva: consuntivo e motivazione della bozza, il target com\'era', async () => {
    leggi();
    vi.mocked(pianoApi.pianoValoreScrivi).mockResolvedValue(indicatore);
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.carica(c);
    const r = c.s.tutte.get()[1]!;
    pagina.actions.bozza(c, r.chiave, 'consuntivo', '24,5');
    await pagina.actions.salva(c, r);
    expect(pianoApi.pianoValoreScrivi).toHaveBeenCalledWith({ id: 'i1', periodo: 2, body: { target: 25, consuntivo: 24.5, motivazione: 'Personale' } });
    expect(c.s.bozze.get()).toEqual({});
  });

  it('transita: propone e rilegge', async () => {
    leggi();
    vi.mocked(pianoApi.pianoValoreTransita).mockResolvedValue(indicatore);
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.carica(c);
    await pagina.actions.transita(c, c.s.tutte.get()[1]!, 'proponi');
    expect(pianoApi.pianoValoreTransita).toHaveBeenCalledWith({ id: 'i1', periodo: 2, transizione: 'proponi', body: { motivo: null } });
  });

  it('respingi: solo col motivo, poi la finestra si chiude', async () => {
    leggi();
    vi.mocked(pianoApi.pianoValoreTransita).mockResolvedValue(indicatore);
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.carica(c);
    pagina.actions.apriRespingi(c, c.s.tutte.get()[0]!);
    await pagina.actions.respingi(c);
    expect(pianoApi.pianoValoreTransita).not.toHaveBeenCalled();
    c.s.motivo.set(' Manca la fonte ');
    await pagina.actions.respingi(c);
    expect(pianoApi.pianoValoreTransita).toHaveBeenCalledWith({ id: 'i1', periodo: 1, transizione: 'respingi', body: { motivo: 'Manca la fonte' } });
    expect(c.s.respingendo.get()).toBe(null);
    pagina.actions.apriRespingi(c, c.s.tutte.get()[0]!);
    pagina.actions.chiudiRespingi(c);
    expect(c.s.respingendo.get()).toBe(null);
  });

  it('l\'assistente acceso: «Suggerisci» mette la motivazione nella bozza della riga, senza salvarla', async () => {
    leggi();
    vi.mocked(assistenteApi.assistenteStato).mockResolvedValue({ acceso: true, modello: 'locale', puoi: true });
    vi.mocked(assistenteApi.assistenteMotivazione).mockResolvedValue({ testo: 'Organico ridotto nel semestre.', modello: 'locale', troncato: false });
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.carica(c);
    const riga = c.s.righe.get()[1]!;
    await pagina.actions.suggerisci(c, riga);
    expect(assistenteApi.assistenteMotivazione).toHaveBeenCalledWith({ body: { indicatore: 'i1', periodo: 2, lingua: 'it' } });
    expect(c.s.bozze.get()['i1:2']).toEqual({ motivazione: 'Organico ridotto nel semestre.' });
    expect(pianoApi.pianoValoreScrivi).not.toHaveBeenCalled();
  });
});
