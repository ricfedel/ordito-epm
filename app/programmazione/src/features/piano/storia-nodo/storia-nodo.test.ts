// storia-nodo.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount } from 'nucleo/test';
import { alberiApi, pianoApi, type StoriaDelNodo } from '@gen/api';
import StoriaNodo from './storia-nodo';

vi.mock('@gen/api');

const storia: StoriaDelNodo = {
  nodo: 'o1', albero: 'a1', codice: '0003', collezione: 'operativi',
  revisioni: [
    { revisione: 9, quando: '2027-03-01T10:00:00Z', autore: 'Anna', motivo: 'variazione', nota: null, nome: 'Variazione 1', atto: 'Delibera 12', cambi: [
      { parte: 'valore', indicatore: 'i1', codice: 'I1', nome: 'Tempi medi', campo: 'target', periodo: 1, prima: 30, dopo: 25 }] },
    { revisione: 4, quando: '2027-02-01T10:00:00Z', autore: 'Anna', motivo: 'modifica', nota: null, nome: null, atto: null, cambi: [
      { parte: 'nodo', indicatore: null, codice: null, nome: null, campo: 'nato', periodo: null, prima: null, dopo: '0003' }] },
  ],
};

describe('storia-nodo', () => {
  it('le revisioni del nodo, dalla più recente, coi cambi e il titolo dall\'albero', async () => {
    vi.mocked(pianoApi.pianoStoriaDelNodo).mockResolvedValue(storia);
    vi.mocked(alberiApi.alberiLeggi).mockResolvedValue({ albero: { id: 'a1', tipo: 'piano', esercizio: 'e1', nodi: 1 }, nodi: [
      { id: 'o1', padre: null, elemento: 'e-o1', collezione: 'operativi', titolo: 'Tempi brevi', codice: '0003', posizione: '001.001', profondita: 1, ordine: 1, chiusoIl: null }] });
    const el = await mount(StoriaNodo, { albero: 'a1', nodo: 'o1' });
    expect(pianoApi.pianoStoriaDelNodo).toHaveBeenCalledWith({ nodo: 'o1' }, expect.anything());
    const testo = (x: Element) => x.textContent!.replace(/\s+/g, ' ').trim();
    expect(testo(el.querySelector('.nota')!)).toBe('001.001 Tempi brevi · codice 0003');
    const revisioni = el.querySelectorAll('.revisione');
    expect([...revisioni].map((r) => testo(r.querySelector('h2')!))).toEqual(['9 · Variazione 1', '4 · modifica']);
    expect(testo(revisioni[0]!.querySelector('li')!)).toBe('I1 · Tempi medi (periodo 1) · Target: 30 → 25');
    expect(testo(revisioni[1]!.querySelector('li')!)).toBe('Nato Nodo: 0003');
  });
});
