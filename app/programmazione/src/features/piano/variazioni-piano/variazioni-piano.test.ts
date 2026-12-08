// variazioni-piano.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { alberiApi, pianoApi, type VariazioneDelPiano } from '@gen/api';
import VariazioniPiano, * as pagina from './variazioni-piano';

vi.mock('@gen/api');

const variazione = (stato: VariazioneDelPiano['stato'], proposte: VariazioneDelPiano['proposte'] = []): VariazioneDelPiano => ({
  id: 'v1', albero: 'a1', numero: 1, nome: 'Variazione 1', atto: 'Delibera 12', stato, motivo: null, creataIl: '2027-03-01T10:00:00Z', creataDa: 'Anna',
  chiusaIl: null, chiusaDa: null, revisione: null, proposte,
});
const leggi = (v: VariazioneDelPiano) => {
  vi.mocked(alberiApi.alberiLeggi).mockResolvedValue({ albero: { id: 'a1', tipo: 'piano', esercizio: 'e27', nodi: 1 },
    nodi: [{ id: 'n1', padre: null, elemento: 'e1', collezione: 'operativi', titolo: 'Tempi brevi', codice: '0001', posizione: '001', profondita: 0, ordine: 1, chiusoIl: null }] });
  vi.mocked(alberiApi.alberiTipi).mockResolvedValue([]);
  vi.mocked(pianoApi.pianoDellAlbero).mockResolvedValue([]);
  vi.mocked(pianoApi.pianoVariazioni).mockResolvedValue([v]);
};

describe('variazioni-piano', () => {
  it('la variazione aperta con le sue proposte e i comandi', async () => {
    leggi(variazione('aperta', [{ id: 'p1', ordine: 1, proposta: { tipo: 'nodo_chiuso', bersaglio: 'n1' } }]));
    const el = await mount(VariazioniPiano, { albero: 'a1' });
    expect(el.querySelector('.proposte li span')!.textContent).toBe('Si chiude 001 Tempi brevi');
    expect([...el.querySelectorAll('.dettaglio .comandi button')].map((b) => b.textContent)).toEqual(['Aggiungi una proposta', 'Approva', 'Respingi']);
  });

  it('approvata: niente comandi', async () => {
    leggi(variazione('approvata'));
    const el = await mount(VariazioniPiano, { albero: 'a1' });
    expect(el.querySelector('.dettaglio .comandi')).toBe(null);
  });

  it('crea: col nome, e l\'atto se c\'è', async () => {
    leggi(variazione('aperta'));
    vi.mocked(pianoApi.pianoVariazioneCrea).mockResolvedValue(variazione('aperta'));
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.carica(c);
    await pagina.actions.crea(c);
    expect(pianoApi.pianoVariazioneCrea).not.toHaveBeenCalled();
    c.s.nome.set(' Variazione 2 ');
    await pagina.actions.crea(c);
    expect(pianoApi.pianoVariazioneCrea).toHaveBeenCalledWith({ albero: 'a1', body: { nome: 'Variazione 2', atto: null } });
    expect(c.s.nome.get()).toBe('');
  });

  it('approva, togli e la proposta nuova rileggono', async () => {
    leggi(variazione('aperta', [{ id: 'p1', ordine: 1, proposta: { tipo: 'nodo_chiuso', bersaglio: 'n1' } }]));
    vi.mocked(pianoApi.pianoVariazioneApprova).mockResolvedValue(variazione('approvata'));
    vi.mocked(pianoApi.pianoVariazioneTogli).mockResolvedValue(variazione('aperta'));
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.carica(c);
    await pagina.actions.togli(c, 'p1');
    expect(pianoApi.pianoVariazioneTogli).toHaveBeenCalledWith({ id: 'v1', proposta: 'p1' });
    await pagina.actions.approva(c);
    expect(pianoApi.pianoVariazioneApprova).toHaveBeenCalledWith({ id: 'v1' });
    pagina.actions.apriProposta(c);
    expect(c.s.proponendo.get()).toBe(true);
    await pagina.actions.proposta(c);
    expect(c.s.proponendo.get()).toBe(false);
    expect(pianoApi.pianoVariazioni).toHaveBeenCalledTimes(4);
    pagina.actions.apriProposta(c);
    pagina.actions.chiudiProposta(c);
    expect(c.s.proponendo.get()).toBe(false);
  });

  it('respingi: solo col motivo', async () => {
    leggi(variazione('aperta'));
    vi.mocked(pianoApi.pianoVariazioneRespingi).mockResolvedValue(variazione('respinta'));
    const c = testCtx(pagina, { albero: 'a1' });
    await pagina.actions.carica(c);
    pagina.actions.apriRespingi(c);
    await pagina.actions.respingi(c);
    expect(pianoApi.pianoVariazioneRespingi).not.toHaveBeenCalled();
    c.s.motivo.set('Fuori tempo');
    await pagina.actions.respingi(c);
    expect(pianoApi.pianoVariazioneRespingi).toHaveBeenCalledWith({ id: 'v1', body: { motivo: 'Fuori tempo' } });
    expect(c.s.respingendo.get()).toBe(false);
    pagina.actions.scegli(c, 'v1');
    pagina.actions.apriRespingi(c);
    pagina.actions.chiudiRespingi(c);
    expect(c.s.respingendo.get()).toBe(false);
  });
});
