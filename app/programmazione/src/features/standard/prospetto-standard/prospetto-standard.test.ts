// prospetto-standard.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { alberiApi, elementiApi, pianoApi, standardApi, type ProspettoDelloStandard } from '@gen/api';
import ProspettoStandard, * as pagina from './prospetto-standard';

vi.mock('@gen/api');

const prospetto = (rispondere = false): ProspettoDelloStandard => ({
  standard: 'PROVA', etichetta: 'Standard di prova', esercizio: 'e27', puoi: { rispondere, approvare: rispondere },
  conti: { requisiti: 2, obbligatori: 2, coperti: 1, omessi: 0, senzaValore: 0, mancanti: 1, approvati: 0, copertura: 50 },
  righe: [
    { requisito: 'P-1', titolo: 'Emissioni di gas serra', sezione: 'Ambiente', tipo: 'quantitativo', unita: 't CO2e', obbligatorio: true, copertura: 'coperto',
      risposta: { id: 'r1', fonte: 'emissioni', indicatore: null, misura: 'totale', testo: null, valore: 5.8, unita: 't CO2e', provvisorio: true, stato: 'da_rivedere', approvataDa: null, approvataIl: null } },
    { requisito: 'P-3', titolo: 'Politica ambientale', sezione: 'Ambiente', tipo: 'qualitativo', unita: null, obbligatorio: true, copertura: 'mancante', risposta: null },
  ],
});
const prepara = (p: ProspettoDelloStandard) => {
  vi.mocked(standardApi.standardCatalogo).mockResolvedValue({ standard: [{ codice: 'PROVA', etichetta: 'Standard di prova', requisiti: [] }] });
  vi.mocked(elementiApi.elenco).mockResolvedValue({ righe: [{ id: 'e27', dati: { anno: 2027 } }] } as never);
  vi.mocked(standardApi.standardProspetto).mockResolvedValue(p);
};

describe('prospetto-standard', () => {
  it('chi legge: la copertura, i requisiti per sezione, il valore provvisorio, nessun comando', async () => {
    prepara(prospetto());
    const el = await mount(ProspettoStandard, {});
    expect(standardApi.standardProspetto).toHaveBeenCalledWith({ standard: 'PROVA', esercizio: 'e27' }, expect.anything());
    expect(el.querySelector('.copertura strong')!.textContent).toBe('50%');
    const testo = (x: Element) => x.textContent!.replace(/\s+/g, ' ').trim();
    expect(testo(el.querySelector('.requisiti .valore')!)).toBe('5,8 t CO2e Inventario delle emissioni · Totale · provvisorio');
    expect([...el.querySelectorAll('.stati')].map(testo)).toEqual(['Coperto', 'Mancante']);
    expect(el.querySelectorAll('.requisiti button')).toHaveLength(0);
    expect(alberiApi.alberiElenco).not.toHaveBeenCalled();
  });

  it('chi risponde: apre un requisito, il testo vuoto non parte, poi salva e rilegge', async () => {
    prepara(prospetto(true));
    vi.mocked(alberiApi.alberiElenco).mockResolvedValue([]);
    vi.mocked(pianoApi.pianoDellAlbero).mockResolvedValue([]);
    vi.mocked(standardApi.standardRispondi).mockResolvedValue(prospetto(true));
    const c = testCtx(pagina, {});
    await pagina.actions.carica(c);
    pagina.actions.apri(c, prospetto().righe[1]!);
    expect(c.s.bozza.get()).toEqual({ fonte: 'testo', indicatore: '', misura: 'totale', testo: '' });
    await pagina.actions.salva(c);
    expect(c.s.avviso.get()).toBe('Manca il testo');
    pagina.actions.campo(c, 'testo', 'La politica ambientale.');
    await pagina.actions.salva(c);
    expect(standardApi.standardRispondi).toHaveBeenCalledWith({ body: { esercizio: 'e27', standard: 'PROVA', requisito: 'P-3', fonte: 'testo', testo: 'La politica ambientale.' } });
    expect(c.s.aperto.get()).toBeNull();
    expect(standardApi.standardProspetto).toHaveBeenCalledTimes(2);
  });
});
