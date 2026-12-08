// prospetto-standard.ts — il prospetto di copertura di uno standard in un esercizio (il primo standard e l'esercizio
// più recente, se non se ne scelgono altri): i conti e la percentuale coperta, i requisiti per sezione con la risposta,
// il valore e la copertura. Chi risponde apre un requisito e sceglie la fonte (un indicatore del piano, l'inventario
// delle emissioni, un testo, l'omissione col motivo); chi approva approva; una risposta si toglie.

import { component, computed, signal, task, type Bound, type Context } from 'nucleo';
import { alberiApi, assistenteApi, elementiApi, pianoApi, standardApi, type ProspettoDelloStandard, type RigaDelProspetto } from '@gen/api';
import { assistente, linguaDellAssistente } from '../../assistente';
import { conLinguaDeiDati } from '../../piano';
import { bozzaPer, rispostaDaSalvare, type RispostaInBozza } from '../standard.model';
import view from './prospetto-standard.view';
import styles from './prospetto-standard.css?inline';

export const props = {};
export const events = {};

export const state = () => {
  const lettura = task(async (_: void, abort) => {
    const o = { signal: abort };
    const [catalogo, esercizi] = await Promise.all([
      standardApi.standardCatalogo(await conLinguaDeiDati({}), o),
      elementiApi.elenco({ collezione: 'esercizi', campi: 'anno', ordina: '-anno', dimensione: 100 }, o),
    ]);
    return { catalogo, esercizi: esercizi.righe.map((e) => ({ id: e.id, anno: String(e.dati.anno ?? '') })) };
  });
  /** Il prospetto; per chi risponde, gli indicatori aperti dell'esercizio. */
  const prospetto = task(async (q: { standard: string; esercizio: string }, abort) => {
    const o = { signal: abort };
    const p = await standardApi.standardProspetto(await conLinguaDeiDati({ standard: q.standard, esercizio: q.esercizio }), o);
    const indicatori = p.puoi.rispondere
      ? await alberiApi.alberiElenco({ esercizio: q.esercizio }, o)
        .then((aa) => Promise.all(aa.map((a) => pianoApi.pianoDellAlbero({ albero: a.id }, o))))
        .then((ll) => ll.flat().filter((i) => !i.chiuso))
      : [];
    return { prospetto: p, indicatori };
  });
  return {
    lettura, prospetto,
    standard: signal(''),
    esercizio: signal(''),
    /** Il requisito aperto in scrittura, e la sua bozza. */
    aperto: signal<string | null>(null),
    bozza: signal<RispostaInBozza | null>(null),
    avviso: signal<string | null>(null),
    comando: task((fare: () => Promise<ProspettoDelloStandard>) => fare()),
    /** Il testo proposto dall'assistente (R11) per il requisito aperto. */
    proposta: task((q: { esercizio: string; standard: string; requisito: string }) => assistenteApi.assistenteRequisito({ body: { ...q, lingua: linguaDellAssistente() } })),
    puoAssistente: computed(() => assistente.s.puoi.get()),
    catalogo: computed(() => lettura.data.get()?.catalogo.standard ?? []),
    esercizi: computed(() => lettura.data.get()?.esercizi ?? []),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  async carica(c: Ctx) {
    void assistente.a.pronto();
    const esito = await c.s.lettura.run();
    if (!esito.ok) return;
    if (!c.s.standard.get() && esito.data.catalogo.standard[0]) c.s.standard.set(esito.data.catalogo.standard[0].codice);
    if (!c.s.esercizio.get() && esito.data.esercizi[0]) c.s.esercizio.set(esito.data.esercizi[0].id);
    await actions.leggi(c);
  },
  leggi({ s }: Ctx) {
    if (!s.standard.get() || !s.esercizio.get()) return;
    return s.prospetto.run({ standard: s.standard.get(), esercizio: s.esercizio.get() });
  },
  scegli(c: Ctx, quale: 'standard' | 'esercizio', valore: string) {
    c.s[quale].set(valore);
    actions.chiudi(c);
    return actions.leggi(c);
  },
  apri({ s }: Ctx, r: RigaDelProspetto) {
    s.aperto.set(r.requisito);
    s.bozza.set(bozzaPer(r));
    s.avviso.set(null);
  },
  chiudi({ s }: Ctx) {
    s.aperto.set(null);
    s.bozza.set(null);
    s.avviso.set(null);
  },
  campo({ s }: Ctx, campo: keyof RispostaInBozza, valore: string) {
    const b = s.bozza.get();
    if (b) s.bozza.set({ ...b, [campo]: valore } as RispostaInBozza);
  },
  /** Il testo proposto dall'assistente finisce nella bozza: si rivede e si salva come sempre. */
  async suggerisci(c: Ctx) {
    const requisito = c.s.aperto.get();
    if (!requisito) return;
    const esito = await c.s.proposta.run({ esercizio: c.s.esercizio.get(), standard: c.s.standard.get(), requisito });
    if (esito.ok) actions.campo(c, 'testo', esito.data.testo);
  },
  /** Un comando: se riesce, il prospetto si rilegge. */
  async esegui(c: Ctx, fare: () => Promise<ProspettoDelloStandard>) {
    c.s.avviso.set(null);
    const esito = await c.s.comando.run(fare);
    if (esito.ok) await actions.leggi(c);
    return esito.ok;
  },
  async salva(c: Ctx) {
    const b = c.s.bozza.get();
    const requisito = c.s.aperto.get();
    if (!b || !requisito) return;
    const r = rispostaDaSalvare(b, { esercizio: c.s.esercizio.get(), standard: c.s.standard.get(), requisito });
    if ('errore' in r) return c.s.avviso.set(r.errore);
    if (await actions.esegui(c, () => standardApi.standardRispondi({ body: r.corpo }))) actions.chiudi(c);
  },
  approva(c: Ctx, id: string) {
    return actions.esegui(c, () => standardApi.standardRispostaApprova({ id }));
  },
  togli(c: Ctx, id: string) {
    return actions.esegui(c, () => standardApi.standardRispostaElimina({ id }));
  },
};
export type Actions = Bound<typeof actions>;

export default component('prospetto-standard', { props, events, state, actions, view, styles, onConnect: (c, a) => a.carica() });
