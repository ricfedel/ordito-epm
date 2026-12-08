// storia-piano.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { pianoApi, type RevisioneDelPiano } from '@gen/api';
import StoriaPiano, * as pagina from './storia-piano';

vi.mock('@gen/api');

const revisione = (n: number, nome: string | null = null): RevisioneDelPiano =>
  ({ revisione: n, quando: '2027-03-01T10:00:00Z', autore: 'Anna', motivo: nome ? 'variazione' : 'modifica', nota: null, nome, atto: nome ? 'Delibera 12' : null });
const leggi = () => {
  vi.mocked(pianoApi.pianoRevisioni).mockResolvedValue([revisione(9, 'Variazione 1'), revisione(5), revisione(2)]);
  vi.mocked(pianoApi.pianoConfronto).mockResolvedValue({ da: 2, a: 9,
    nodi: [{ nodo: 'n1', codice: '0001', posizione: '001', titolo: 'Tempi brevi', cambio: 'cambiato', campi: [{ campo: 'titolo', periodo: null, prima: 'Tempi', dopo: 'Tempi brevi' }] }],
    indicatori: [{ indicatore: 'i1', nodo: 'n1', codice: 'I1', nome: 'Tempi medi', cambio: 'nato', campi: [] }] });
};

describe('storia-piano', () => {
  it('dalla prima all\'ultima: i cambi e le revisioni', async () => {
    leggi();
    const el = await mount(StoriaPiano, { albero: 'a1' });
    expect(pianoApi.pianoConfronto).toHaveBeenCalledWith({ albero: 'a1', da: 2, a: 9 }, expect.anything());
    expect(el.querySelector('.campi li')!.textContent!.replace(/\s+/g, ' ').trim()).toBe('Titolo: Tempi → Tempi brevi');
    expect(el.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(el.querySelector('tbody strong')!.textContent).toBe('Variazione 1');
  });

  it('scegli: un\'altra revisione, e solo se «a» viene dopo «da»', async () => {
    leggi();
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.carica(c);
    await pagina.actions.scegli(c, 'da', 5);
    expect(pianoApi.pianoConfronto).toHaveBeenLastCalledWith({ albero: 'a1', da: 5, a: 9 }, expect.anything());
    await pagina.actions.scegli(c, 'a', 5);
    expect(pianoApi.pianoConfronto).toHaveBeenCalledTimes(2);
  });
});
