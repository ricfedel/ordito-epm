// programmazione-piano.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { alberiApi, pianoApi, type NodoAlbero } from '@gen/api';
import ProgrammazionePiano, * as pagina from './programmazione-piano';

vi.mock('@gen/api');

const nodo = (id: string, posizione: string, collezione: string, titolo: string): NodoAlbero => ({
  id, padre: null, elemento: `e-${id}`, collezione, titolo, codice: id, posizione, profondita: posizione.split('.').length - 1, ordine: 1, chiusoIl: null,
});
const leggi = () => {
  vi.mocked(alberiApi.alberiLeggi).mockResolvedValue({
    albero: { id: 'a1', tipo: 'piano', esercizio: 'e27', nodi: 2 },
    nodi: [nodo('s1', '001', 'strategici', 'Città semplice'), nodo('o1', '001.001', 'operativi', 'Tempi')],
  });
  vi.mocked(alberiApi.alberiTipi).mockResolvedValue([{ nome: 'piano', etichetta: 'Piano della performance', scala: [
    { collezione: 'strategici', gradino: 1, titolo: 'titolo', riporta: [], indicatori: false, validazione: false },
    { collezione: 'operativi', gradino: 2, titolo: 'titolo', riporta: [], indicatori: true, validazione: true },
  ] }]);
  vi.mocked(pianoApi.pianoDellAlbero).mockResolvedValue([]);
};

describe('programmazione-piano', () => {
  it('mostra i nodi nell\'ordine, col titolo del tipo d\'albero', async () => {
    leggi();
    const el = await mount(ProgrammazionePiano, { albero: 'a1' });
    expect(el.querySelector('h1')!.textContent).toBe('Piano della performance');
    expect([...el.querySelectorAll('.voce')].map((b) => b.textContent!.replace(/\s+/g, ' ').trim())).toEqual(['001 Città semplice', '001.001 Tempi']);
  });

  it('scegli: un nodo che porta indicatori li mostra, uno che non li porta no', async () => {
    leggi();
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.carica(c);
    pagina.actions.scegli(c, 'o1');
    expect(c.s.portaIndicatori.get()).toBe(true);
    pagina.actions.scegli(c, 's1');
    expect(c.s.portaIndicatori.get()).toBe(false);
  });

  it('aggiunto: chiude la finestra, rilegge e sceglie il nodo nuovo', async () => {
    leggi();
    const c = testCtx(pagina, { albero: 'a1' });
    pagina.actions.apriAggiunta(c, null);
    expect(c.s.aggiunta.get()).toBe(null);
    await pagina.actions.aggiunto(c, 'o1');
    expect([c.s.aggiunta.get(), c.s.scelto.get()]).toEqual([undefined, 'o1']);
    expect(alberiApi.alberiLeggi).toHaveBeenCalledWith({ id: 'a1' }, expect.anything());
    pagina.actions.apriAggiunta(c, null);
    pagina.actions.chiudiAggiunta(c);
    expect(c.s.aggiunta.get()).toBe(undefined);
  });

  it('chiudiNodo: chiude e rilegge', async () => {
    leggi();
    vi.mocked(alberiApi.alberiNodoChiudi).mockResolvedValue(nodo('o1', '001.001', 'operativi', 'Tempi'));
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.chiudiNodo(c, 'o1');
    expect(alberiApi.alberiNodoChiudi).toHaveBeenCalledWith({ nodo: 'o1' });
    expect(alberiApi.alberiLeggi).toHaveBeenCalled();
  });
});
