// indicatori-nodo.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { pianoApi, type IndicatoreDelPiano, type NodoAlbero } from '@gen/api';
import IndicatoriNodo, * as ind from './indicatori-nodo';

vi.mock('@gen/api');

const nodo: NodoAlbero = { id: 'n1', padre: null, elemento: 'e1', collezione: 'operativi', titolo: 'Tempi', codice: '0001', posizione: '001', profondita: 0, ordine: 1, chiusoIl: null };
const valore = { periodo: 1, etichetta: '1° semestre', target: 25, consuntivo: 27, scostamento: -2, fuoriTarget: true, motivazione: 'Personale', stato: 'proposto' as const, motivo: null };
const indicatore: IndicatoreDelPiano = {
  id: 'i1', nodo: 'n1', codice: 'I1', nome: 'Tempi medi', unita: 'giorni', andamento: 'decrescente', periodicita: 'annuale',
  decimali: 1, base: 30, tolleranza: 0, peso: 1, ordine: 1, chiuso: false, validazione: true, valori: [valore],
};

describe('indicatori-nodo', () => {
  it('mostra gli indicatori con i target per periodo e lo stato', async () => {
    const el = await mount(IndicatoriNodo, { nodo, indicatori: [indicatore] });
    expect(el.querySelector('h3')!.textContent).toContain('I1 · Tempi medi');
    expect(el.querySelector<HTMLInputElement>('input.numero')!.value).toBe('25,0');
    expect(el.querySelector('.stato')!.textContent).toBe('Proposto');
  });

  it('target: scrive il periodo lasciando consuntivo e motivazione, ed emette cambiato', async () => {
    vi.mocked(pianoApi.pianoValoreScrivi).mockResolvedValue(indicatore);
    const c = testCtx(ind, { nodo, indicatori: [indicatore] });
    await ind.actions.target(c, indicatore, valore, '24,5');
    expect(pianoApi.pianoValoreScrivi).toHaveBeenCalledWith({ id: 'i1', periodo: 1, body: { target: 24.5, consuntivo: 27, motivazione: 'Personale' } });
    expect(c.emitted).toEqual([{ name: 'cambiato', detail: undefined }]);
  });

  it('target uguale: niente da scrivere', async () => {
    const c = testCtx(ind, { nodo, indicatori: [indicatore] });
    await ind.actions.target(c, indicatore, valore, '25');
    expect(pianoApi.pianoValoreScrivi).not.toHaveBeenCalled();
  });

  it('chiudiIndicatore: chiude ed emette cambiato', async () => {
    vi.mocked(pianoApi.pianoIndicatoreChiudi).mockResolvedValue({ ...indicatore, chiuso: true });
    const c = testCtx(ind, { nodo, indicatori: [indicatore] });
    await ind.actions.chiudiIndicatore(c, 'i1');
    expect(pianoApi.pianoIndicatoreChiudi).toHaveBeenCalledWith({ id: 'i1' });
    expect(c.emitted).toEqual([{ name: 'cambiato', detail: undefined }]);
  });

  it('apri, salvato e chiudiScheda governano la finestra', () => {
    const c = testCtx(ind, { nodo, indicatori: [] });
    ind.actions.apri(c, null);
    expect(c.s.scheda.get()).toBe(null);
    ind.actions.salvato(c);
    expect([c.s.scheda.get(), c.emitted.length]).toEqual([undefined, 1]);
    ind.actions.apri(c, indicatore);
    ind.actions.chiudiScheda(c);
    expect(c.s.scheda.get()).toBe(undefined);
  });
});
