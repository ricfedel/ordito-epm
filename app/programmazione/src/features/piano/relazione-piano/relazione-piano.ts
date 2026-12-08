// relazione-piano.ts — la relazione di un albero: il piano all'ultima revisione dell'esercizio, coi consuntivi di
// adesso. Per ogni nodo, nell'ordine dell'albero, il raggiungimento calcolato e quello che vale, con la forzatura; sotto,
// i suoi indicatori coi target e i consuntivi dei periodi. Si propone una forzatura (raggiungimento e motivo), e chi
// valida i valori la valida o la respinge col motivo.

import { component, computed, prop, signal, task, type Bound, type Context, type Props } from 'nucleo';
import { assistenteApi, pianoApi, type ForzaturaDelPiano } from '@gen/api';
import { assistente, linguaDellAssistente } from '../../assistente';
import 'ordito-base-ui/condivisi/finestra-modale/finestra-modale';
import { daTesto } from '../piano.model';
import view from './relazione-piano.view';
import styles from './relazione-piano.css?inline';

export const props = {
  albero: prop.string(),
};
export const events = {};

/** La forzatura che si sta scrivendo: su un nodo o su un indicatore, col suo nome per la finestra. */
export type Bersaglio = { nodo?: string; indicatore?: string; nome: string };

export const state = (_: Props<typeof props>) => {
  const lettura = task((albero: string, abort) => pianoApi.pianoRelazione({ albero }, { signal: abort }));
  const relazione = computed(() => lettura.data.get() ?? null);
  return {
    lettura, relazione,
    perNodo: computed(() => new Map((relazione.get()?.raggiungimento.nodi ?? []).map((r) => [r.nodo, r]))),
    perIndicatore: computed(() => new Map((relazione.get()?.raggiungimento.indicatori ?? []).map((r) => [r.indicatore ?? '', r]))),
    comando: task((fare: () => Promise<unknown>) => fare()),
    forzando: signal<Bersaglio | null>(null),
    valore: signal(''),
    motivo: signal(''),
    respingendo: signal<ForzaturaDelPiano | null>(null),
    rifiuto: signal(''),
    /** La bozza della relazione proposta dall'assistente (R11): si rivede e si copia dove serve. */
    bozza: task((albero: string) => assistenteApi.assistenteRelazione({ body: { albero, lingua: linguaDellAssistente() } })),
    testoBozza: signal(''),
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
  async suggerisciBozza({ s, p }: Ctx) {
    const esito = await s.bozza.run(p.albero.get());
    if (esito.ok) s.testoBozza.set(esito.data.testo);
  },
  scriviBozza({ s }: Ctx, testo: string) {
    s.testoBozza.set(testo);
  },
  async esegui(c: Ctx, fare: () => Promise<unknown>) {
    const esito = await c.s.comando.run(fare);
    if (esito.ok) await actions.carica(c);
    return esito.ok;
  },
  apriForzatura({ s }: Ctx, b: Bersaglio) {
    s.valore.set('');
    s.motivo.set('');
    s.comando.reset();
    s.forzando.set(b);
  },
  chiudiForzatura({ s }: Ctx) {
    s.forzando.set(null);
  },
  async forza(c: Ctx) {
    const b = c.s.forzando.get();
    const raggiungimento = daTesto(c.s.valore.get());
    const motivo = c.s.motivo.get().trim();
    if (!b || raggiungimento === null || !motivo) return;
    const body = { nodo: b.nodo ?? null, indicatore: b.indicatore ?? null, raggiungimento, motivo };
    if (await actions.esegui(c, () => pianoApi.pianoForzaturaProponi({ body }))) c.s.forzando.set(null);
  },
  valida(c: Ctx, f: ForzaturaDelPiano) {
    return actions.esegui(c, () => pianoApi.pianoForzaturaValida({ id: f.id }));
  },
  apriRespingi({ s }: Ctx, f: ForzaturaDelPiano) {
    s.rifiuto.set('');
    s.respingendo.set(f);
  },
  chiudiRespingi({ s }: Ctx) {
    s.respingendo.set(null);
  },
  async respingi(c: Ctx) {
    const f = c.s.respingendo.get();
    const motivo = c.s.rifiuto.get().trim();
    if (!f || !motivo) return;
    if (await actions.esegui(c, () => pianoApi.pianoForzaturaRespingi({ id: f.id, body: { motivo } }))) c.s.respingendo.set(null);
  },
};
export type Actions = Bound<typeof actions>;

export default component('relazione-piano', {
  props, events, state, actions, view, styles,
  onConnect: (c, a) => a.carica(),
  onProps: (c, a) => a.carica(),
});
