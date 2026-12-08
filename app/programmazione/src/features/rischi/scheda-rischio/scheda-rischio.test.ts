// scheda-rischio.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { rischiApi, type MatriceDeiRischi, type RischioDelRegistro } from '@gen/api';
import SchedaRischio, * as pagina from './scheda-rischio';

vi.mock('@gen/api');

const matrice: MatriceDeiRischi = {
  probabilita: [{ etichetta: 'Rara' }, { etichetta: 'Probabile' }], impatto: [{ etichetta: 'Lieve' }, { etichetta: 'Grave' }],
  soglie: [{ nome: 'basso', etichetta: 'Basso', da: 1 }, { nome: 'alto', etichetta: 'Alto', da: 3 }], categorie: [],
};
const nessuna = { modificare: false, riesame: false, misure: false, chiudi: false, riapri: false };
const rischio = (x: Partial<RischioDelRegistro> = {}): RischioDelRegistro => ({
  id: 'r1', codice: 'R-002', esercizio: 'e27', titolo: 'Code allo sportello', descrizione: null, categoria: null, stato: 'aperto', motivo: null,
  nodo: { id: 'n1', albero: 'a1', codice: '0001', posizione: '001', titolo: 'Servizi più vicini' },
  inerente: { probabilita: 2, impatto: 2, punteggio: 4, livello: 'alto' }, residuo: null, responsabile: { id: 'p9', nome: 'Rossi Mario' },
  misure: [{ id: 'm1', descrizione: 'Formazione', responsabile: { id: 'p1', nome: 'Neri Anna' }, scadenza: '2020-01-31', stato: 'da_fare', fattaIl: null, scaduta: true, puoiAggiornare: true }],
  riesami: [], puoi: nessuna, ...x,
});

describe('scheda-rischio', () => {
  it('il responsabile di una misura: la vede scaduta e ne cambia lo stato, il resto si legge', async () => {
    vi.mocked(rischiApi.rischiLeggi).mockResolvedValue(rischio());
    vi.mocked(rischiApi.rischiMatrice).mockResolvedValue(matrice);
    vi.mocked(rischiApi.rischiMisuraModifica).mockResolvedValue(rischio());
    const el = await mount(SchedaRischio, { rischio: 'r1' });
    expect(el.querySelector('h1')!.textContent).toBe('R-002 · Code allo sportello');
    expect(el.querySelector('#rischio-titolo')).toBeNull();
    expect(el.querySelector('.misura .stato.male')!.textContent).toBe('Scaduta');
    const c = testCtx(pagina, { rischio: 'r1' });
    await pagina.actions.carica(c);
    await pagina.actions.statoMisura(c, 'm1', 'fatta');
    expect(rischiApi.rischiMisuraModifica).toHaveBeenCalledWith({ id: 'm1', body: { stato: 'fatta' } });
  });

  it('chi gestisce: il riesame parte dall\'attuale e si registra', async () => {
    vi.mocked(rischiApi.rischiLeggi).mockResolvedValue(rischio({ puoi: { ...nessuna, riesame: true } }));
    vi.mocked(rischiApi.rischiMatrice).mockResolvedValue(matrice);
    vi.mocked(rischiApi.rischiRiesame).mockResolvedValue(rischio());
    const c = testCtx(pagina, { rischio: 'r1' });
    await pagina.actions.carica(c);
    expect(c.s.riesame.get()).toEqual({ probabilita: '2', impatto: '2', nota: '' });
    pagina.actions.campoRiesame(c, 'probabilita', '1');
    await pagina.actions.riesamina(c);
    expect(rischiApi.rischiRiesame).toHaveBeenCalledWith({ id: 'r1', body: { probabilita: 1, impatto: 2, nota: null } });
  });
});
