// pagina-assistente.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { assistenteApi, elementiApi } from '@gen/api';
import PaginaAssistente, * as pagina from './pagina-assistente';

vi.mock('@gen/api');

const esercizi = () => vi.mocked(elementiApi.elenco).mockResolvedValue({ righe: [{ id: 'e27', dati: { anno: 2027 } }] } as never);

describe('pagina-assistente', () => {
  it('spento: lo dice, e niente domanda', async () => {
    vi.mocked(assistenteApi.assistenteStato).mockResolvedValue({ acceso: false, modello: null, puoi: false });
    esercizi();
    const el = await mount(PaginaAssistente, {});
    expect(el.querySelector('.avviso')!.textContent).toContain('L\'assistente è spento');
    expect(el.querySelector('textarea')).toBeNull();
  });

  it('acceso: la domanda va con l\'esercizio e la lingua, la risposta si mostra da verificare', async () => {
    vi.mocked(assistenteApi.assistenteStato).mockResolvedValue({ acceso: true, modello: 'locale', puoi: true });
    esercizi();
    vi.mocked(assistenteApi.assistenteDomanda).mockResolvedValue({ testo: 'Due obiettivi sono sotto il target.', modello: 'locale', troncato: false });
    const c = testCtx(pagina, {});
    await pagina.actions.carica(c);
    pagina.actions.scrivi(c, '  Che cosa è sotto il target?  ');
    await pagina.actions.chiedi(c);
    expect(assistenteApi.assistenteDomanda).toHaveBeenCalledWith({ body: { esercizio: 'e27', domanda: 'Che cosa è sotto il target?', lingua: 'it' } });
    expect(c.s.risposta.data.get()!.testo).toBe('Due obiettivi sono sotto il target.');
  });
});
