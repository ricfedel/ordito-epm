// inventario-emissioni.ts — l'inventario delle emissioni di un esercizio (il più recente, se non se ne sceglie un
// altro): il totale in t CO2e e le quote dei tre scope, i totali per fonte, struttura e mese, i dati di attività. Aperto,
// chi può scrive i dati e li corregge; chiuso, i dati sono fermi e un totale si riporta nel consuntivo di un indicatore
// annuale del piano. Si riapre col motivo.

import { component, computed, signal, t, task, type Bound, type Context } from 'nucleo';
import { alberiApi, elementiApi, emissioniApi, pianoApi, type InventarioDelleEmissioni, type MisuraDaRiportare } from '@gen/api';
import { conLinguaDeiDati } from '../../piano';
import { datoDaSalvare, datoVuoto, indicatoriAnnuali, type DatoInBozza } from '../emissioni.model';
import view from './inventario-emissioni.view';
import styles from './inventario-emissioni.css?inline';

export const props = {};
export const events = {};

export interface RiportoInBozza {
  indicatore: string;
  misura: MisuraDaRiportare;
  motivazione: string;
}

export const state = () => {
  const lettura = task(async (_: void, abort) => {
    const o = { signal: abort };
    const [catalogo, esercizi] = await Promise.all([
      emissioniApi.emissioniCatalogo(await conLinguaDeiDati({}), o),
      elementiApi.elenco({ collezione: 'esercizi', campi: 'anno', ordina: '-anno', dimensione: 100 }, o),
    ]);
    return { catalogo, esercizi: esercizi.righe.map((e) => ({ id: e.id, anno: String(e.dati.anno ?? '') })) };
  });
  /** L'inventario dell'esercizio; per chi scrive i nodi aperti (le strutture), per chi riporta gli indicatori annuali. */
  const esercizio = task(async (id: string, abort) => {
    const o = { signal: abort };
    const inventario = await emissioniApi.emissioniInventario(await conLinguaDeiDati({ esercizio: id }), o);
    const alberi = inventario.puoi.scrivere || inventario.puoi.riportare ? await alberiApi.alberiElenco({ esercizio: id }, o) : [];
    const [nodi, indicatori] = await Promise.all([
      inventario.puoi.scrivere
        ? Promise.all(alberi.map(async (a) => alberiApi.alberiLeggi(await conLinguaDeiDati({ id: a.id }), o))).then((ll) => ll.flatMap((l) => l.nodi.filter((n) => !n.chiusoIl)))
        : [],
      inventario.puoi.riportare
        ? Promise.all(alberi.map((a) => pianoApi.pianoDellAlbero({ albero: a.id }, o))).then((ll) => indicatoriAnnuali(ll.flat()))
        : [],
    ]);
    return { inventario, nodi, indicatori };
  });
  return {
    lettura, esercizio,
    scelto: signal(''),
    dato: signal<DatoInBozza>(datoVuoto()),
    riporto: signal<RiportoInBozza>({ indicatore: '', misura: 'totale', motivazione: '' }),
    motivo: signal(''),
    avviso: signal<string | null>(null),
    esito: signal<string | null>(null),
    comando: task((fare: () => Promise<unknown>) => fare()),
    riportoInCorso: task((fare: () => Promise<{ consuntivo: number }>) => fare()),
    catalogo: computed(() => lettura.data.get()?.catalogo),
    esercizi: computed(() => lettura.data.get()?.esercizi ?? []),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  async carica(c: Ctx) {
    const esito = await c.s.lettura.run();
    if (!esito.ok) return;
    if (!c.s.scelto.get() && esito.data.esercizi[0]) c.s.scelto.set(esito.data.esercizi[0].id);
    await actions.leggiEsercizio(c);
  },
  leggiEsercizio({ s }: Ctx) {
    if (!s.scelto.get()) return;
    return s.esercizio.run(s.scelto.get());
  },
  scegliEsercizio(c: Ctx, id: string) {
    c.s.scelto.set(id);
    c.s.esito.set(null);
    return actions.leggiEsercizio(c);
  },
  campoDato({ s }: Ctx, campo: keyof DatoInBozza, valore: string) {
    s.dato.set({ ...s.dato.get(), [campo]: valore });
  },
  campoRiporto({ s }: Ctx, campo: keyof RiportoInBozza, valore: string) {
    s.riporto.set({ ...s.riporto.get(), [campo]: valore } as RiportoInBozza);
  },
  scriviMotivo({ s }: Ctx, motivo: string) {
    s.motivo.set(motivo);
  },
  /** Un comando; se riesce, l'inventario si rilegge. */
  async esegui(c: Ctx, fare: () => Promise<unknown>) {
    c.s.avviso.set(null);
    const esito = await c.s.comando.run(fare);
    if (esito.ok) await actions.leggiEsercizio(c);
    return esito.ok;
  },
  async aggiungi(c: Ctx) {
    const r = datoDaSalvare(c.s.dato.get());
    if ('errore' in r) return c.s.avviso.set(r.errore);
    if (await actions.esegui(c, () => emissioniApi.emissioniDatoCrea({ esercizio: c.s.scelto.get(), body: r.corpo }))) c.s.dato.set(datoVuoto());
  },
  correggi(c: Ctx, id: string, testo: string) {
    const q = Number(testo.replace(/\./g, '').replace(',', '.'));
    if (!testo.trim() || !Number.isFinite(q) || q < 0) return c.s.avviso.set(t('La quantità è un numero non negativo'));
    return actions.esegui(c, () => emissioniApi.emissioniDatoModifica({ id, body: { quantita: q } }));
  },
  elimina(c: Ctx, id: string) {
    return actions.esegui(c, () => emissioniApi.emissioniDatoElimina({ id }));
  },
  chiudi(c: Ctx) {
    return actions.esegui(c, () => emissioniApi.emissioniChiudi({ esercizio: c.s.scelto.get() }));
  },
  async riapri(c: Ctx) {
    if (await actions.esegui(c, () => emissioniApi.emissioniRiapri({ esercizio: c.s.scelto.get(), body: { motivo: c.s.motivo.get() } }))) c.s.motivo.set('');
  },
  async riporta(c: Ctx) {
    const r = c.s.riporto.get();
    c.s.esito.set(null);
    const esito = await c.s.riportoInCorso.run(() => emissioniApi.emissioniRiporta({
      esercizio: c.s.scelto.get(), body: { indicatore: r.indicatore, misura: r.misura, motivazione: r.motivazione.trim() || null },
    }));
    if (esito.ok) c.s.esito.set(String(esito.data.consuntivo));
  },
};
export type Actions = Bound<typeof actions>;
export type Inventario = InventarioDelleEmissioni;

export default component('inventario-emissioni', { props, events, state, actions, view, styles, onConnect: (c, a) => a.carica() });
