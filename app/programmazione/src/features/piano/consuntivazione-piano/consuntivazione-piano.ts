// consuntivazione-piano.ts — la consuntivazione di un albero: una riga per periodo di ogni indicatore aperto, nell'ordine
// dei nodi, col target, il consuntivo e la motivazione da scrivere, lo scostamento e lo stato. Dove la scala chiede la
// validazione, i comandi del valore: proponi, valida, respingi (col motivo, in una finestra). Un filtro per stato.

import { component, computed, prop, signal, task, type Bound, type Context, type Props } from 'nucleo';
import { alberiApi, assistenteApi, pianoApi } from '@gen/api';
import { assistente, linguaDellAssistente } from '../../assistente';
import { conteggi, daTesto, righeConsuntivo, type RigaConsuntivo } from '../piano.model';
import 'ordito-base-ui/condivisi/finestra-modale/finestra-modale';
import view from './consuntivazione-piano.view';
import styles from './consuntivazione-piano.css?inline';
import { conLinguaDeiDati } from '../lingua-dei-dati';

export type Bozza = { consuntivo?: string; motivazione?: string };

export const props = {
  albero: prop.string(),
};
export const events = {};

export const state = (_: Props<typeof props>) => {
  const lettura = task(async (albero: string, abort) => {
    const o = { signal: abort };
    const [letto, piano] = await Promise.all([alberiApi.alberiLeggi(await conLinguaDeiDati({ id: albero }), o), pianoApi.pianoDellAlbero({ albero }, o)]);
    return { nodi: letto.nodi, piano };
  });
  const filtro = signal('');
  const tutte = computed(() => righeConsuntivo(lettura.data.get()?.piano ?? [], lettura.data.get()?.nodi ?? [], ''));
  return {
    lettura, filtro, tutte,
    righe: computed(() => (filtro.get() ? tutte.get().filter((r) => r.valore.stato === filtro.get()) : tutte.get())),
    conteggi: computed(() => conteggi(tutte.get())),
    /** Quello che si sta scrivendo, per riga (`<indicatore>:<periodo>`), finché non si salva. */
    bozze: signal<Readonly<Record<string, Bozza>>>({}),
    comando: task((fare: () => Promise<unknown>) => fare()),
    respingendo: signal<RigaConsuntivo | null>(null),
    motivo: signal(''),
    /** La motivazione proposta dall'assistente (R11), per la riga `proponendo`. */
    proposta: task((q: { indicatore: string; periodo: number }) => assistenteApi.assistenteMotivazione({ body: { ...q, lingua: linguaDellAssistente() } })),
    proponendo: signal<string | null>(null),
    puoAssistente: computed(() => assistente.s.puoi.get()),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  carica({ s, p }: Ctx) {
    void assistente.a.pronto();
    return s.lettura.run(p.albero.get());
  },
  /** La motivazione proposta dall'assistente finisce nella bozza della riga: si rivede e si salva come sempre. */
  async suggerisci(c: Ctx, r: RigaConsuntivo) {
    c.s.proponendo.set(r.chiave);
    const esito = await c.s.proposta.run({ indicatore: r.indicatore.id, periodo: r.valore.periodo });
    c.s.proponendo.set(null);
    if (esito.ok) actions.bozza(c, r.chiave, 'motivazione', esito.data.testo);
  },
  filtra({ s }: Ctx, stato: string) {
    s.filtro.set(stato);
  },
  bozza({ s }: Ctx, chiave: string, campo: keyof Bozza, valore: string) {
    s.bozze.set({ ...s.bozze.get(), [chiave]: { ...s.bozze.get()[chiave], [campo]: valore } });
  },
  /** Scrive consuntivo e motivazione della riga; il target resta quello della programmazione. */
  async salva(c: Ctx, r: RigaConsuntivo) {
    const b = c.s.bozze.get()[r.chiave] ?? {};
    const body = {
      target: r.valore.target ?? null,
      consuntivo: b.consuntivo !== undefined ? daTesto(b.consuntivo) : (r.valore.consuntivo ?? null),
      motivazione: b.motivazione !== undefined ? b.motivazione : (r.valore.motivazione ?? null),
    };
    const esito = await c.s.comando.run(() => pianoApi.pianoValoreScrivi({ id: r.indicatore.id, periodo: r.valore.periodo, body }));
    if (!esito.ok) return;
    const { [r.chiave]: _, ...resto } = c.s.bozze.get();
    c.s.bozze.set(resto);
    await actions.carica(c);
  },
  async transita(c: Ctx, r: RigaConsuntivo, transizione: 'proponi' | 'valida' | 'respingi', motivo: string | null = null) {
    const esito = await c.s.comando.run(() =>
      pianoApi.pianoValoreTransita({ id: r.indicatore.id, periodo: r.valore.periodo, transizione, body: { motivo } }));
    if (esito.ok) await actions.carica(c);
    return esito.ok;
  },
  apriRespingi({ s }: Ctx, r: RigaConsuntivo) {
    s.motivo.set('');
    s.respingendo.set(r);
  },
  chiudiRespingi({ s }: Ctx) {
    s.respingendo.set(null);
  },
  async respingi(c: Ctx) {
    const r = c.s.respingendo.get();
    if (!r || !c.s.motivo.get().trim()) return;
    if (await actions.transita(c, r, 'respingi', c.s.motivo.get().trim())) c.s.respingendo.set(null);
  },
};
export type Actions = Bound<typeof actions>;

export default component('consuntivazione-piano', {
  props, events, state, actions, view, styles,
  onConnect: (c, a) => a.carica(),
  onProps: (c, a) => a.carica(),
});
