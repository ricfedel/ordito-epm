import { describe, it, expect } from 'vitest';
import { descrizione } from './prodotto';

describe('prodotto', () => {
  it('EPM: il suo nome, la home dei dati', () => {
    expect([descrizione.nome, descrizione.home]).toEqual(['EPM', '/contenuti']);
  });

  it('il piano e la valutazione in cima al menù, gli alberi, il piano e la valutazione fra le risorse dei permessi', () => {
    expect(descrizione.sezioni()[0]?.voci.map((v) => v.href)).toEqual(['/piano', '/valutazione', '/rischi', '/emissioni', '/standard', '/assistente']);
    expect(descrizione.risorse().map((r) => r.nome)).toEqual(expect.arrayContaining(['_alberi', '_piano', '_valutazione', '_rischi', '_emissioni', '_standard', '_assistente']));
  });
});
