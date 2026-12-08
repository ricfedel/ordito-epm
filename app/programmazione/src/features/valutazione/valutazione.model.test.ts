// valutazione.model.test.ts
import { describe, it, expect } from 'vitest';
import type { AlberoLetto, NodoAlbero, TipoAlbero } from '@gen/api';
import { candidati, obiettiviDaSalvare, punteggio, vociDaSalvare } from './valutazione.model';

const nodo = (id: string, collezione: string, chiuso = false): NodoAlbero => ({
  id, padre: null, elemento: `e-${id}`, collezione, titolo: id, codice: id, posizione: '001', profondita: 0, ordine: 1, chiusoIl: chiuso ? '2027-01-01T00:00:00Z' : null,
});
const tipo: TipoAlbero = { nome: 'piano', etichetta: 'Piano', scala: [
  { collezione: 'strategici', gradino: 1, titolo: 'titolo', riporta: [], indicatori: false, validazione: false },
  { collezione: 'azioni', gradino: 2, titolo: 'titolo', riporta: [], indicatori: true, validazione: false }] };

describe('valutazione.model', () => {
  it('i candidati: nodi aperti che portano indicatori', () => {
    const letto: AlberoLetto = { albero: { id: 'a', tipo: 'piano', esercizio: 'e', nodi: 3 }, nodi: [nodo('s', 'strategici'), nodo('a1', 'azioni'), nodo('a2', 'azioni', true)] };
    expect(candidati([{ letto, tipo }]).map((n) => n.id)).toEqual(['a1']);
  });

  it('gli obiettivi da salvare: i pesi sono numeri più di zero', () => {
    expect(obiettiviDaSalvare([{ nodo: 'a1', etichetta: 'Sportello', peso: '2,5' }])).toEqual({ corpo: [{ nodo: 'a1', peso: 2.5 }] });
    expect(obiettiviDaSalvare([{ nodo: 'a1', etichetta: 'Sportello', peso: '0' }])).toEqual({ errore: 'Il peso di «Sportello» è un numero più di zero' });
  });

  it('i punteggi da salvare: sulla scala, il vuoto toglie', () => {
    const scala = { min: 1, max: 5 };
    const bozza = new Map([['C1', { punteggio: '4', nota: ' Bene ' }], ['C2', { punteggio: '', nota: '' }]]);
    expect(vociDaSalvare(bozza, scala, (c) => c)).toEqual({ corpo: [{ codice: 'C1', punteggio: 4, nota: 'Bene' }, { codice: 'C2', punteggio: null, nota: null }] });
    expect(vociDaSalvare(new Map([['C1', { punteggio: '6', nota: '' }]]), scala, () => 'Guida')).toEqual({ errore: 'Il punteggio di «Guida» va da 1 a 5' });
  });

  it('i punteggi da leggere', () => {
    expect([punteggio(87), punteggio(64.55), punteggio(null)]).toEqual(['87', '64,6', '—']);
  });
});
