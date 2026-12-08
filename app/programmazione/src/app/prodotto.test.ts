import { describe, it, expect } from 'vitest';
import { descrizione } from './prodotto';

describe('prodotto', () => {
  it('EPM: il suo nome, la home dei dati', () => {
    expect([descrizione.nome, descrizione.home]).toEqual(['EPM', '/contenuti']);
  });

  it('il piano in cima al menù, gli alberi e il piano fra le risorse dei permessi', () => {
    expect(descrizione.sezioni()[0]?.voci.map((v) => v.href)).toEqual(['/piano']);
    expect(descrizione.risorse().map((r) => r.nome)).toEqual(expect.arrayContaining(['_alberi', '_piano']));
  });
});
