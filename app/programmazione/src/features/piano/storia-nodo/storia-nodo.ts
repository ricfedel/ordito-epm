// storia-nodo.ts — la storia di un nodo (R6): le revisioni che l'hanno toccato, dalla più recente, ciascuna coi suoi
// cambi: la posizione e la chiusura del nodo, i campi del suo elemento, il peso, i suoi indicatori e i loro valori.
// Il titolo del nodo viene dall'albero, nella lingua dell'interfaccia.

import { component, computed, prop, task, type Bound, type Context, type Props } from 'nucleo';
import { alberiApi, pianoApi } from '@gen/api';
import modello from 'ordito-dati-ui/stores/modello';
import { conLinguaDeiDati } from '../lingua-dei-dati';
import view from './storia-nodo.view';
import styles from './storia-nodo.css?inline';

export const props = {
  albero: prop.string(),
  nodo: prop.string(),
};
export const events = {};

export const state = (_: Props<typeof props>) => {
  const lettura = task(async (q: { albero: string; nodo: string }, abort) => {
    const o = { signal: abort };
    const [storia, letto] = await Promise.all([
      pianoApi.pianoStoriaDelNodo({ nodo: q.nodo }, o),
      alberiApi.alberiLeggi(await conLinguaDeiDati({ id: q.albero }), o),
    ]);
    return { storia, nodo: letto.nodi.find((n) => n.id === q.nodo) };
  });
  return {
    lettura,
    storia: computed(() => lettura.data.get()?.storia),
    /** L'etichetta di un campo dell'elemento, dalla sua collezione nel modello. */
    etichettaCampo: computed(() => {
      const c = modello.s.collezioni.get().get(lettura.data.get()?.storia.collezione ?? '');
      return (campo: string) => c?.campi.find((f) => f.nome === campo)?.etichetta;
    }),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  carica({ s, p }: Ctx) {
    return s.lettura.run({ albero: p.albero.get(), nodo: p.nodo.get() });
  },
};
export type Actions = Bound<typeof actions>;

export default component('storia-nodo', {
  props, events, state, actions, view, styles,
  onConnect: (c, a) => a.carica(),
  onProps: (c, a) => a.carica(),
});
