// relazione-piano.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { pianoApi, type ForzaturaDelPiano, type RelazioneDelPiano } from '@gen/api';
import RelazionePiano, * as pagina from './relazione-piano';

vi.mock('@gen/api');

const forzatura: ForzaturaDelPiano = { id: 'f1', nodo: 'n1', indicatore: null, raggiungimento: 90, motivo: 'Fornitore', stato: 'proposta', rifiuto: null,
  creataIl: '2027-03-01T10:00:00Z', creataDa: 'Anna', chiusaIl: null, chiusaDa: null };
const relazione: RelazioneDelPiano = {
  piano: { albero: 'a1', revisione: 12, indicatori: [],
    nodi: [{ id: 'n1', padre: null, elemento: 'e1', collezione: 'operativi', titolo: 'Tempi brevi', codice: '0001', posizione: '001', profondita: 0, ordine: 1, chiuso: false, peso: 1, dati: null }] },
  raggiungimento: { albero: 'a1', indicatori: [], nodi: [{ nodo: 'n1', indicatore: null, peso: 1, calcolato: 72.5, effettivo: 72.5, forzatura }] },
};

describe('relazione-piano', () => {
  it('il raggiungimento del nodo e la forzatura proposta coi suoi comandi', async () => {
    vi.mocked(pianoApi.pianoRelazione).mockResolvedValue(relazione);
    const el = await mount(RelazionePiano, { albero: 'a1' });
    expect(el.querySelector('.effettivo')!.textContent).toBe('72,5%');
    expect([...el.querySelectorAll('.comandi-riga button')].map((b) => b.textContent)).toEqual(['Valida', 'Respingi']);
  });

  it('forza: solo con valore e motivo', async () => {
    vi.mocked(pianoApi.pianoRelazione).mockResolvedValue(relazione);
    vi.mocked(pianoApi.pianoForzaturaProponi).mockResolvedValue(forzatura);
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.carica(c);
    pagina.actions.apriForzatura(c, { nodo: 'n1', nome: '001 Tempi brevi' });
    c.s.valore.set('90');
    await pagina.actions.forza(c);
    expect(pianoApi.pianoForzaturaProponi).not.toHaveBeenCalled();
    c.s.motivo.set(' Fornitore ');
    await pagina.actions.forza(c);
    expect(pianoApi.pianoForzaturaProponi).toHaveBeenCalledWith({ body: { nodo: 'n1', indicatore: null, raggiungimento: 90, motivo: 'Fornitore' } });
    expect(c.s.forzando.get()).toBe(null);
    pagina.actions.apriForzatura(c, { indicatore: 'i1', nome: 'I1' });
    pagina.actions.chiudiForzatura(c);
    expect(c.s.forzando.get()).toBe(null);
  });

  it('valida e respingi (col motivo)', async () => {
    vi.mocked(pianoApi.pianoRelazione).mockResolvedValue(relazione);
    vi.mocked(pianoApi.pianoForzaturaValida).mockResolvedValue(forzatura);
    vi.mocked(pianoApi.pianoForzaturaRespingi).mockResolvedValue(forzatura);
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.carica(c);
    await pagina.actions.valida(c, forzatura);
    expect(pianoApi.pianoForzaturaValida).toHaveBeenCalledWith({ id: 'f1' });
    pagina.actions.apriRespingi(c, forzatura);
    await pagina.actions.respingi(c);
    expect(pianoApi.pianoForzaturaRespingi).not.toHaveBeenCalled();
    c.s.rifiuto.set('Non documentato');
    await pagina.actions.respingi(c);
    expect(pianoApi.pianoForzaturaRespingi).toHaveBeenCalledWith({ id: 'f1', body: { motivo: 'Non documentato' } });
    expect(c.s.respingendo.get()).toBe(null);
    pagina.actions.apriRespingi(c, forzatura);
    pagina.actions.chiudiRespingi(c);
    expect(c.s.respingendo.get()).toBe(null);
  });
});
