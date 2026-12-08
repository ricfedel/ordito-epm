// standard.model.test.ts
import { describe, it, expect } from 'vitest';
import type { RigaDelProspetto } from '@gen/api';
import { bozzaPer, fontiPer, perSezione, rispostaDaSalvare } from './standard.model';

const riga = (requisito: string, sezione: string | null, tipo: 'quantitativo' | 'qualitativo' = 'quantitativo'): RigaDelProspetto =>
  ({ requisito, titolo: requisito, sezione, tipo, unita: null, obbligatorio: true, copertura: 'mancante', risposta: null });
const dove = { esercizio: 'e27', standard: 'PROVA', requisito: 'P-1' };

describe('standard.model', () => {
  it('le fonti per tipo e la bozza di partenza', () => {
    expect(fontiPer('quantitativo')).toEqual(['indicatore', 'emissioni', 'omesso']);
    expect(fontiPer('qualitativo')).toEqual(['testo', 'omesso']);
    expect(bozzaPer(riga('P-3', null, 'qualitativo'))).toEqual({ fonte: 'testo', indicatore: '', misura: 'totale', testo: '' });
  });

  it('le righe per sezione, nell\'ordine in cui compaiono', () => {
    const g = perSezione([riga('A', 'Ambiente'), riga('S', 'Servizi'), riga('B', 'Ambiente'), riga('X', null)]);
    expect(g.map((x) => [x.sezione, x.righe.map((r) => r.requisito)])).toEqual([['Ambiente', ['A', 'B']], ['Servizi', ['S']], ['', ['X']]]);
  });

  it('la risposta da salvare', () => {
    const b = { fonte: 'indicatore' as const, indicatore: '', misura: 'totale' as const, testo: '' };
    expect(rispostaDaSalvare(b, dove)).toEqual({ errore: 'Scegli l\'indicatore' });
    expect(rispostaDaSalvare({ ...b, indicatore: 'i1' }, dove)).toEqual({ corpo: { ...dove, fonte: 'indicatore', indicatore: 'i1' } });
    expect(rispostaDaSalvare({ ...b, fonte: 'emissioni', misura: 'scope2' }, dove)).toEqual({ corpo: { ...dove, fonte: 'emissioni', misura: 'scope2' } });
    expect(rispostaDaSalvare({ ...b, fonte: 'omesso', testo: ' ' }, dove)).toEqual({ errore: 'Per omettere un requisito serve il motivo' });
    expect(rispostaDaSalvare({ ...b, fonte: 'testo', testo: ' Politica ' }, dove)).toEqual({ corpo: { ...dove, fonte: 'testo', testo: 'Politica' } });
  });
});
