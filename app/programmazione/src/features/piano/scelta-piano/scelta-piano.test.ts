// scelta-piano.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { alberiApi, elementiApi } from '@gen/api';
import SceltaPiano, * as scelta from './scelta-piano';

vi.mock('@gen/api');

const leggi = () => {
  vi.mocked(alberiApi.alberiElenco).mockResolvedValue([{ id: 'a1', tipo: 'piano', esercizio: 'e27', nodi: 12 }]);
  vi.mocked(alberiApi.alberiTipi).mockResolvedValue([{ nome: 'piano', etichetta: 'Piano della performance', scala: [] }]);
  vi.mocked(elementiApi.elenco).mockResolvedValue({ righe: [{ id: 'e27', dati: { anno: 2027 } }], pagina: 1, dimensione: 100, righeTotali: 1 } as never);
};

describe('scelta-piano', () => {
  it('mostra gli alberi con esercizio, tipo e collegamenti', async () => {
    leggi();
    const el = await mount(SceltaPiano, {});
    const riga = el.querySelector('tbody tr')!;
    expect(riga.textContent).toContain('2027');
    expect(riga.textContent).toContain('Piano della performance');
    expect([...riga.querySelectorAll('a')].map((x) => x.getAttribute('href'))).toEqual(['/piano/a1', '/piano/a1/consuntivi']);
  });

  it('crea: manda tipo ed esercizio e rilegge', async () => {
    leggi();
    vi.mocked(alberiApi.alberiCrea).mockResolvedValue({ id: 'a2', tipo: 'piano', esercizio: 'e27', nodi: 0 });
    const c = testCtx(scelta, {});
    c.s.form.fields.tipo.set('piano');
    c.s.form.fields.esercizio.set('e27');
    await scelta.actions.crea(c);
    expect(alberiApi.alberiCrea).toHaveBeenCalledWith({ body: { tipo: 'piano', esercizio: 'e27' } });
    expect(alberiApi.alberiElenco).toHaveBeenCalled();
  });
});
