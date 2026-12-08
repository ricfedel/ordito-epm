// rischi.model.test.ts
import { describe, it, expect } from 'vitest';
import type { CellaDellaMappa, MatriceDeiRischi } from '@gen/api';
import { righeDellaMappa, scelteDellaScala, tonoDelLivello } from './rischi.model';

const matrice = (n: number): MatriceDeiRischi => ({
  probabilita: [{ etichetta: 'Rara' }, { etichetta: 'Probabile' }], impatto: [{ etichetta: 'Lieve' }, { etichetta: 'Grave' }],
  soglie: ['basso', 'medio', 'alto', 'critico'].slice(0, n).map((nome, i) => ({ nome, etichetta: nome, da: i * 2 + 1 })), categorie: [],
});

describe('rischi.model', () => {
  it('i toni dei livelli: il primo verde, l\'ultimo rosso', () => {
    expect(['basso', 'medio', 'alto', 'critico'].map((l) => tonoDelLivello(matrice(4), l))).toEqual(['tono-0', 'tono-1', 'tono-2', 'tono-3']);
    expect(['basso', 'medio', 'alto'].map((l) => tonoDelLivello(matrice(3), l))).toEqual(['tono-0', 'tono-2', 'tono-3']);
    expect(tonoDelLivello(matrice(3), 'boh')).toBe('');
  });

  it('le righe della mappa: la probabilità più alta in cima', () => {
    const cella = (probabilita: number, impatto: number): CellaDellaMappa => ({ probabilita, impatto, punteggio: probabilita * impatto, livello: 'basso', inerenti: 0, attuali: 0 });
    const righe = righeDellaMappa([cella(1, 1), cella(1, 2), cella(2, 1), cella(2, 2)]);
    expect(righe.map((r) => r.map((c) => `${c.probabilita}${c.impatto}`))).toEqual([['21', '22'], ['11', '12']]);
  });

  it('le scelte di una scala', () => {
    expect(scelteDellaScala([{ etichetta: 'Rara' }, { etichetta: 'Probabile' }])).toEqual([{ valore: 1, etichetta: '1 · Rara' }, { valore: 2, etichetta: '2 · Probabile' }]);
  });
});
