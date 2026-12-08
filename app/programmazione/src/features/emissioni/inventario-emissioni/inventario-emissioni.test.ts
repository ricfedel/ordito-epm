// inventario-emissioni.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount, testCtx } from 'nucleo/test';
import { alberiApi, elementiApi, emissioniApi, pianoApi, type InventarioDelleEmissioni } from '@gen/api';
import InventarioEmissioni, * as pagina from './inventario-emissioni';

vi.mock('@gen/api');

const nessuna = { scrivere: false, correggere: false, chiudere: false, riaprire: false, riportare: false };
const inventario = (x: Partial<InventarioDelleEmissioni> = {}): InventarioDelleEmissioni => ({
  esercizio: 'e27', anno: 2027, stato: 'aperto', motivo: null, tCo2e: 4.8,
  perScope: [{ scope: 1, tCo2e: 2 }, { scope: 2, tCo2e: 2.8 }, { scope: 3, tCo2e: 0 }],
  perFonte: [{ fonte: 'GAS', etichetta: 'Gas naturale', scope: 1, unita: 'm³', quantita: 1000, fattore: 2, tCo2e: 2 }],
  perStruttura: [{ struttura: null, posizione: null, titolo: null, tCo2e: 4.8 }],
  perMese: [{ mese: null, tCo2e: 2 }, { mese: 1, tCo2e: 2.8 }],
  senzaFattore: [], dati: [{ id: 'd1', fonte: 'GAS', struttura: null, mese: null, quantita: 1000, nota: null, fattore: 2, kgCo2e: 2000 }],
  puoi: nessuna, ...x,
});
const prepara = (inv: InventarioDelleEmissioni) => {
  vi.mocked(emissioniApi.emissioniCatalogo).mockResolvedValue({ fonti: [{ codice: 'GAS', etichetta: 'Gas naturale', scope: 1, unita: 'm³', fattori: [{ dalAnno: 2020, kgCo2e: 2 }] }] });
  vi.mocked(elementiApi.elenco).mockResolvedValue({ righe: [{ id: 'e27', dati: { anno: 2027 } }] } as never);
  vi.mocked(emissioniApi.emissioniInventario).mockResolvedValue(inv);
};

describe('inventario-emissioni', () => {
  it('chi legge: il totale, le quote degli scope, i dati, senza comandi', async () => {
    prepara(inventario());
    const el = await mount(InventarioEmissioni, {});
    expect(el.querySelector('.totale strong')!.textContent).toBe('4,8 t CO2e');
    expect([...el.querySelectorAll('.scope .valore')].map((x) => x.textContent)).toEqual(['2 t · 42%', '2,8 t · 58%', '0 t · 0%']);
    expect(alberiApi.alberiElenco).not.toHaveBeenCalled();
    expect(el.querySelector('form.nuovo')).toBeNull();
    expect(el.querySelector('.riporto')).toBeNull();
  });

  it('chiuso, chi riporta: gli indicatori annuali, e il consuntivo scritto', async () => {
    prepara(inventario({ stato: 'chiuso', puoi: { ...nessuna, riaprire: true, riportare: true } }));
    vi.mocked(alberiApi.alberiElenco).mockResolvedValue([{ id: 'a1', tipo: 'piano', esercizio: 'e27', nodi: 1 }]);
    vi.mocked(pianoApi.pianoDellAlbero).mockResolvedValue([
      { id: 'i1', periodicita: 'annuale', chiuso: false, codice: 'I1', nome: 'Emissioni' }, { id: 'i2', periodicita: 'semestrale', chiuso: false, codice: 'I2', nome: 'Altro' }] as never);
    vi.mocked(emissioniApi.emissioniRiporta).mockResolvedValue({ indicatore: 'i1', consuntivo: 4.8 });
    const c = testCtx(pagina, {});
    await pagina.actions.carica(c);
    expect(c.s.esercizio.data.get()!.indicatori.map((i) => i.id)).toEqual(['i1']);
    pagina.actions.campoRiporto(c, 'indicatore', 'i1');
    pagina.actions.campoRiporto(c, 'misura', 'scope2');
    await pagina.actions.riporta(c);
    expect(emissioniApi.emissioniRiporta).toHaveBeenCalledWith({ esercizio: 'e27', body: { indicatore: 'i1', misura: 'scope2', motivazione: null } });
    expect(c.s.esito.get()).toBe('4.8');
  });

  it('il dato nuovo: senza fonte non parte, con la fonte si manda e l\'inventario si rilegge', async () => {
    prepara(inventario({ puoi: { ...nessuna, scrivere: true } }));
    vi.mocked(alberiApi.alberiElenco).mockResolvedValue([]);
    vi.mocked(emissioniApi.emissioniDatoCrea).mockResolvedValue(inventario());
    const c = testCtx(pagina, {});
    await pagina.actions.carica(c);
    await pagina.actions.aggiungi(c);
    expect(c.s.avviso.get()).toBe('Scegli la fonte');
    pagina.actions.campoDato(c, 'fonte', 'GAS');
    pagina.actions.campoDato(c, 'quantita', '1500');
    await pagina.actions.aggiungi(c);
    expect(emissioniApi.emissioniDatoCrea).toHaveBeenCalledWith({ esercizio: 'e27', body: { fonte: 'GAS', quantita: 1500, mese: null, struttura: null, nota: null } });
    expect(emissioniApi.emissioniInventario).toHaveBeenCalledTimes(2);
  });
});
