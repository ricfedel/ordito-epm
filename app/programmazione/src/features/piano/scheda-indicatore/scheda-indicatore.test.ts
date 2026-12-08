// scheda-indicatore.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { pianoApi, type IndicatoreDelPiano } from '@gen/api';
import SchedaIndicatore, * as scheda from './scheda-indicatore';

vi.mock('@gen/api');

const indicatore: IndicatoreDelPiano = {
  id: 'i1', nodo: 'n1', codice: 'I1', nome: 'Tempi medi', unita: 'giorni', andamento: 'decrescente', periodicita: 'semestrale',
  decimali: 1, base: 30, tolleranza: 0, peso: 1, ordine: 1, chiuso: false, validazione: true, valori: [],
};

describe('scheda-indicatore', () => {
  it('un indicatore esistente: i suoi valori nei campi, il codice no', async () => {
    const el = await mount(SchedaIndicatore, { aperta: true, nodo: 'n1', indicatore });
    expect(el.querySelector<HTMLInputElement>('[name="nome"]')!.value).toBe('Tempi medi');
    expect(el.querySelector('[name="codice"]')).toBe(null);
  });

  it('salva un nuovo: il codice vuoto non si manda', async () => {
    vi.mocked(pianoApi.pianoIndicatoreCrea).mockResolvedValue(indicatore);
    const c = testCtx(scheda, { aperta: true, nodo: 'n1' });
    scheda.actions.inizializza(c);
    c.s.form.fields.nome.set('Tempi medi');
    await scheda.actions.salva(c);
    expect(pianoApi.pianoIndicatoreCrea).toHaveBeenCalledWith({ nodo: 'n1', body: expect.objectContaining({ nome: 'Tempi medi', codice: null, andamento: 'crescente', periodicita: 'annuale' }) });
    expect(c.emitted).toEqual([{ name: 'salvato', detail: indicatore }]);
  });

  it('salva un esistente: la modifica, senza codice', async () => {
    vi.mocked(pianoApi.pianoIndicatoreModifica).mockResolvedValue(indicatore);
    const c = testCtx(scheda, { aperta: true, nodo: 'n1', indicatore });
    scheda.actions.inizializza(c);
    await scheda.actions.salva(c);
    const body = vi.mocked(pianoApi.pianoIndicatoreModifica).mock.calls[0]![0].body;
    expect(body).toEqual(expect.objectContaining({ nome: 'Tempi medi', periodicita: 'semestrale' }));
    expect('codice' in body).toBe(false);
  });

  it('chiudi: emette chiusa', () => {
    const c = testCtx(scheda, { aperta: true });
    scheda.actions.chiudi(c);
    expect(c.emitted).toEqual([{ name: 'chiusa', detail: undefined }]);
  });
});
