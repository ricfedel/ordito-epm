// pagina-assistente.ts — le domande all'assistente su un esercizio (il più recente, se non se ne sceglie un altro):
// risponde coi dati che chi chiede può leggere. La risposta è una proposta da verificare. Gli amministratori vedono
// sotto il registro delle ultime richieste (chi, che cosa, quanto, con quale esito; mai i testi).

import { component, computed, signal, task, type Bound, type Context } from 'nucleo';
import { assistenteApi, elementiApi } from '@gen/api';
import sessione from 'ordito-base-ui/stores/sessione';
import assistente, { linguaDellAssistente } from '../assistente.store';
import view from './pagina-assistente.view';
import styles from './pagina-assistente.css?inline';

export const props = {};
export const events = {};

export const state = () => {
  const amministratore = computed(() => sessione.s.amministratore.get());
  return {
    amministratore,
    esercizi: task(async (_: void, abort) => (await elementiApi.elenco({ collezione: 'esercizi', campi: 'anno', ordina: '-anno', dimensione: 100 }, { signal: abort }))
      .righe.map((e) => ({ id: e.id, anno: String(e.dati.anno ?? '') }))),
    registro: task((_: void, abort) => assistenteApi.assistenteRichieste({}, { signal: abort })),
    risposta: task((q: { esercizio: string; domanda: string }) => assistenteApi.assistenteDomanda({ body: { ...q, lingua: linguaDellAssistente() } })),
    esercizio: signal(''),
    domanda: signal(''),
    puoi: computed(() => assistente.s.puoi.get()),
    acceso: computed(() => assistente.s.lettura.data.get()?.acceso ?? false),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  async carica({ s }: Ctx) {
    await assistente.a.pronto();
    const esito = await s.esercizi.run();
    if (esito.ok && !s.esercizio.get() && esito.data[0]) s.esercizio.set(esito.data[0].id);
    if (s.amministratore.get()) await s.registro.run();
  },
  scegli({ s }: Ctx, id: string) {
    s.esercizio.set(id);
  },
  scrivi({ s }: Ctx, domanda: string) {
    s.domanda.set(domanda);
  },
  async chiedi({ s }: Ctx) {
    const domanda = s.domanda.get().trim();
    if (!domanda || !s.esercizio.get()) return;
    await s.risposta.run({ esercizio: s.esercizio.get(), domanda });
    if (s.amministratore.get()) await s.registro.run();
  },
};
export type Actions = Bound<typeof actions>;

export default component('pagina-assistente', { props, events, state, actions, view, styles, onConnect: (c, a) => a.carica() });
