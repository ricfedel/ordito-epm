// proposta-variazione.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, settle, testCtx } from 'nucleo/test';
import { pianoApi, type VariazioneDelPiano } from '@gen/api';
import PropostaVariazione, * as finestra from './proposta-variazione';

vi.mock('@gen/api');

const tipo = { nome: 'piano', etichetta: 'Piano', scala: [{ collezione: 'operativi', gradino: 1, titolo: 'titolo', riporta: [], indicatori: true, validazione: true }] };
const contesto = {
  nodi: [{ id: 'n1', padre: null, elemento: 'e1', collezione: 'operativi', titolo: 'Tempi brevi', codice: '0001', posizione: '001', profondita: 0, ordine: 1, chiusoIl: null }],
  indicatori: [], proposte: [],
};

describe('proposta-variazione', () => {
  it('mostra i campi del tipo scelto', async () => {
    const el = await mount(PropostaVariazione, { aperta: true, variazione: 'v1', contesto, tipo });
    expect(el.querySelector('dialog[open] #proposta-collezione')).not.toBe(null);
    (el.querySelector('#proposta-tipo') as HTMLSelectElement).value = 'peso_nodo';
    el.querySelector('#proposta-tipo')!.dispatchEvent(new Event('change'));
    await settle();
    expect(el.querySelector('dialog[open] #proposta-numero')).not.toBe(null);
    expect(el.querySelector('dialog[open] #proposta-collezione')).toBe(null);
  });

  it('salva: la proposta dalla bozza, col campo del titolo della scala; poi «proposta»', async () => {
    vi.mocked(pianoApi.pianoVariazioneProponi).mockResolvedValue({ id: 'v1' } as VariazioneDelPiano);
    const c = testCtx(finestra, { aperta: true, variazione: 'v1', contesto, tipo });
    finestra.actions.inizializza(c);
    finestra.actions.cambia(c, 'tipo', 'elemento');
    finestra.actions.cambia(c, 'nodo', 'n1');
    finestra.actions.cambia(c, 'titolo', 'Più brevi');
    await finestra.actions.salva(c);
    expect(pianoApi.pianoVariazioneProponi).toHaveBeenCalledWith({ id: 'v1', body: { tipo: 'elemento', bersaglio: 'e1', dati: { titolo: 'Più brevi' } } });
    expect(c.emitted).toEqual([{ name: 'proposta', detail: { id: 'v1' } }]);
  });

  it('un errore del server resta nella finestra', async () => {
    vi.mocked(pianoApi.pianoVariazioneProponi).mockRejectedValue(new Error('Proposta 2: il padre è chiuso'));
    const c = testCtx(finestra, { aperta: true, variazione: 'v1', contesto, tipo });
    finestra.actions.inizializza(c);
    await finestra.actions.salva(c);
    expect(c.s.salvataggio.error.get()).toBeTruthy();
    expect(c.emitted).toEqual([]);
    finestra.actions.chiudi(c);
    expect(c.emitted).toEqual([{ name: 'chiusa', detail: undefined }]);
  });
});
