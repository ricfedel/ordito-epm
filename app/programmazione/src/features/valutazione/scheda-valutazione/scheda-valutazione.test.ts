// scheda-valutazione.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { alberiApi, valutazioneApi, type SchedaDiValutazione } from '@gen/api';
import SchedaValutazione, * as pagina from './scheda-valutazione';

vi.mock('@gen/api');

const nessuna = { obiettivi: false, voci: false, assegna: false, valuta: false, riapri: false, chiudi: false };
const scheda = (x: Partial<SchedaDiValutazione> = {}): SchedaDiValutazione => ({
  id: 's1', esercizio: 'e27', stato: 'assegnata', provvisorio: true, punteggio: null, nota: null, commento: null, motivo: null,
  persona: { id: 'p1', nome: 'Rossi Mario' }, valutatore: { id: 'p2', nome: 'Neri Anna' },
  modello: { nome: 'dirigenti', etichetta: 'Scheda dei dirigenti', parti: [
    { tipo: 'obiettivi', etichetta: 'Obiettivi', peso: 60 },
    { tipo: 'comportamenti', etichetta: 'Comportamenti', peso: 40, scala: { min: 1, max: 5 }, voci: [{ codice: 'C1', etichetta: 'Guida del gruppo' }] }] },
  obiettivi: [{ nodo: 'n1', albero: 'a1', codice: '0002', posizione: '001.001', titolo: 'Sportello unico', chiuso: false, peso: 1, raggiungimento: 80 }],
  voci: [{ codice: 'C1', punteggio: null, nota: null }],
  parti: [{ tipo: 'obiettivi', peso: 60, punteggio: 80 }, { tipo: 'comportamenti', peso: 40, punteggio: null }],
  puoi: { ...nessuna, voci: true, valuta: true },
  ...x,
});

describe('scheda-valutazione', () => {
  it('assegnata: gli obiettivi da leggere, i punteggi da scrivere, la valuta', async () => {
    vi.mocked(valutazioneApi.valutazioneScheda).mockResolvedValue(scheda());
    const el = await mount(SchedaValutazione, { scheda: 's1' });
    expect(alberiApi.alberiElenco).not.toHaveBeenCalled();
    expect(el.querySelector('tbody td')!.textContent!.replace(/\s+/g, ' ').trim()).toBe('001.001 Sportello unico');
    expect(el.querySelectorAll('.voci input')).toHaveLength(2);
    expect([...el.querySelectorAll('.azioni button')].map((b) => b.textContent!.trim())).toEqual(['Valuta']);
  });

  it('i punteggi: fuori scala non si mandano; giusti si salvano e la scheda si rilegge', async () => {
    vi.mocked(valutazioneApi.valutazioneScheda).mockResolvedValue(scheda());
    vi.mocked(valutazioneApi.valutazioneVoci).mockResolvedValue(scheda());
    const c = testCtx(pagina, { scheda: 's1' });
    await pagina.actions.carica(c);
    pagina.actions.voce(c, 'C1', 'punteggio', '7');
    await pagina.actions.salvaVoci(c);
    expect(c.s.avviso.get()).toBe('Il punteggio di «Guida del gruppo» va da 1 a 5');
    expect(valutazioneApi.valutazioneVoci).not.toHaveBeenCalled();
    pagina.actions.voce(c, 'C1', 'punteggio', '4');
    await pagina.actions.salvaVoci(c);
    expect(valutazioneApi.valutazioneVoci).toHaveBeenCalledWith({ id: 's1', body: [{ codice: 'C1', punteggio: 4, nota: null }] });
    expect(valutazioneApi.valutazioneScheda).toHaveBeenCalledTimes(2);
  });

  it('in bozza: i candidati dal piano dell\'esercizio, gli obiettivi coi pesi', async () => {
    vi.mocked(valutazioneApi.valutazioneScheda).mockResolvedValue(scheda({ stato: 'bozza', obiettivi: [], puoi: { ...nessuna, obiettivi: true, assegna: true } }));
    vi.mocked(alberiApi.alberiElenco).mockResolvedValue([{ id: 'a1', tipo: 'piano', esercizio: 'e27', nodi: 2 }]);
    vi.mocked(alberiApi.alberiTipi).mockResolvedValue([{ nome: 'piano', etichetta: 'Piano', scala: [
      { collezione: 'strategici', gradino: 1, titolo: 'titolo', riporta: [], indicatori: false, validazione: false },
      { collezione: 'azioni', gradino: 2, titolo: 'titolo', riporta: [], indicatori: true, validazione: false }] }]);
    vi.mocked(alberiApi.alberiLeggi).mockResolvedValue({ albero: { id: 'a1', tipo: 'piano', esercizio: 'e27', nodi: 2 }, nodi: [
      { id: 's', padre: null, elemento: 'es', collezione: 'strategici', titolo: 'Servizi', codice: '0001', posizione: '001', profondita: 0, ordine: 1, chiusoIl: null },
      { id: 'n1', padre: 's', elemento: 'e1', collezione: 'azioni', titolo: 'Sportello unico', codice: '0002', posizione: '001.001', profondita: 1, ordine: 1, chiusoIl: null }] });
    vi.mocked(valutazioneApi.valutazioneObiettivi).mockResolvedValue(scheda());
    const c = testCtx(pagina, { scheda: 's1' });
    await pagina.actions.carica(c);
    expect(c.s.candidati.get().map((n) => n.id)).toEqual(['n1']);
    pagina.actions.aggiungiObiettivo(c, 'n1');
    pagina.actions.peso(c, 'n1', '2,5');
    await pagina.actions.salvaObiettivi(c);
    expect(valutazioneApi.valutazioneObiettivi).toHaveBeenCalledWith({ id: 's1', body: [{ nodo: 'n1', peso: 2.5 }] });
  });
});
