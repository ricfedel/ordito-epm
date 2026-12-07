import { describe, it, expect } from 'vitest';
import { descrizione } from './prodotto';

describe('prodotto', () => {
  it('EPM: il suo nome, la home dei dati', () => {
    expect([descrizione.nome, descrizione.home]).toEqual(['EPM', '/contenuti']);
  });
});
