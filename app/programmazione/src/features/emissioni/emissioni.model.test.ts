// emissioni.model.test.ts
import { describe, it, expect } from 'vitest';
import type { IndicatoreDelPiano } from '@gen/api';
import { datoDaSalvare, datoVuoto, indicatoriAnnuali, nomeDelMese, quote, tonnellate } from './emissioni.model';

describe('emissioni.model', () => {
  it('i mesi, le tonnellate, le quote', () => {
    expect([nomeDelMese(1), nomeDelMese(12), nomeDelMese(null)]).toEqual(['Gennaio', 'Dicembre', 'Anno intero']);
    expect([tonnellate(5.8), tonnellate(12345.6789), tonnellate(null)]).toEqual(['5,8', '12.345,679', '—']);
    expect(quote([{ scope: 1, tCo2e: 2 }, { scope: 2, tCo2e: 6 }, { scope: 3, tCo2e: 0 }]).map((x) => x.quota)).toEqual([25, 75, 0]);
    expect(quote([{ scope: 1, tCo2e: 0 }]).map((x) => x.quota)).toEqual([0]);
  });

  it('il dato da salvare: la fonte e una quantità non negativa', () => {
    expect(datoDaSalvare(datoVuoto())).toEqual({ errore: 'Scegli la fonte' });
    expect(datoDaSalvare({ ...datoVuoto(), fonte: 'GAS', quantita: '-1' })).toEqual({ errore: 'La quantità è un numero non negativo' });
    expect(datoDaSalvare({ fonte: 'ELE', quantita: '1.500,5'.replace('.', ''), mese: '2', struttura: 'n1', nota: ' Bolletta ' }))
      .toEqual({ corpo: { fonte: 'ELE', quantita: 1500.5, mese: 2, struttura: 'n1', nota: 'Bolletta' } });
  });

  it('gli indicatori annuali e aperti', () => {
    const i = (id: string, periodicita: string, chiuso = false) => ({ id, periodicita, chiuso }) as IndicatoreDelPiano;
    expect(indicatoriAnnuali([i('a', 'annuale'), i('b', 'semestrale'), i('c', 'annuale', true)]).map((x) => x.id)).toEqual(['a']);
  });
});
