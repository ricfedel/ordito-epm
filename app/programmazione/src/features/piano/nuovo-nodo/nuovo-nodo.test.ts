// nuovo-nodo.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { alberiApi, elementiApi } from '@gen/api';
import NuovoNodo, * as nuovo from './nuovo-nodo';

vi.mock('@gen/api');

const scala = [{ collezione: 'operativi', gradino: 2, titolo: 'titolo', riporta: [], indicatori: true, validazione: true }];
const padre = { id: 'n1', padre: null, elemento: 'e1', collezione: 'strategici', titolo: 'Città semplice', codice: '0001', posizione: '001', profondita: 0, ordine: 1, chiusoIl: null };

describe('nuovo-nodo', () => {
  it('aperta, propone le collezioni ammesse sotto il padre', async () => {
    const el = await mount(NuovoNodo, { aperta: true, albero: 'a1', esercizio: 'e27', padre, scala });
    expect(el.querySelector('dialog')!.open).toBe(true);
    expect([...el.querySelectorAll('option')].map((o) => o.value)).toEqual(['operativi']);
  });

  it('salva: crea l\'elemento, poi il nodo sotto il padre, ed emette il nodo', async () => {
    vi.mocked(elementiApi.crea).mockResolvedValue({ id: 'e9' } as never);
    vi.mocked(alberiApi.alberiNodoCrea).mockResolvedValue({ ...padre, id: 'n9' });
    const c = testCtx(nuovo, { aperta: true, albero: 'a1', esercizio: 'e27', padre, scala });
    nuovo.actions.inizializza(c);
    c.s.titolo.set(' Ridurre i tempi ');
    await nuovo.actions.salva(c);
    expect(elementiApi.crea).toHaveBeenCalledWith({ collezione: 'operativi', body: { dati: { titolo: 'Ridurre i tempi' } } });
    expect(alberiApi.alberiNodoCrea).toHaveBeenCalledWith({ id: 'a1', body: { elemento: 'e9', padre: 'n1' } });
    expect(c.emitted).toEqual([{ name: 'aggiunto', detail: 'n9' }]);
  });

  it('chiudi: emette chiusa', () => {
    const c = testCtx(nuovo, { aperta: true });
    nuovo.actions.chiudi(c);
    expect(c.emitted).toEqual([{ name: 'chiusa', detail: undefined }]);
  });
});
