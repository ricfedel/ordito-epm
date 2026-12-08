// storia-piano.ts — la storia di un albero: le revisioni che l'hanno toccato (le variazioni col nome e l'atto), e il
// confronto fra due di loro: i nodi e gli indicatori nati, chiusi o cambiati, campo per campo, prima e dopo. Senza
// scelta, il confronto va dalla prima revisione all'ultima.

import { component, computed, prop, signal, task, type Bound, type Context, type Props } from 'nucleo';
import { pianoApi } from '@gen/api';
import view from './storia-piano.view';
import styles from './storia-piano.css?inline';

export const props = {
  albero: prop.string(),
};
export const events = {};

export const state = (_: Props<typeof props>) => {
  const revisioni = task((albero: string, abort) => pianoApi.pianoRevisioni({ albero }, { signal: abort }));
  const confronto = task((q: { albero: string; da: number; a: number }, abort) => pianoApi.pianoConfronto(q, { signal: abort }));
  const elenco = computed(() => revisioni.data.get() ?? []);
  return {
    revisioni, confronto, elenco,
    da: signal(0),
    a: signal(0),
    /** Le revisioni dalla più vecchia, per le scelte. */
    inOrdine: computed(() => [...elenco.get()].reverse()),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  async carica(c: Ctx) {
    const esito = await c.s.revisioni.run(c.p.albero.get());
    if (!esito.ok || esito.data.length < 2) return;
    c.s.a.set(esito.data[0]!.revisione);
    c.s.da.set(esito.data[esito.data.length - 1]!.revisione);
    await actions.confronta(c);
  },
  async scegli(c: Ctx, quale: 'da' | 'a', revisione: number) {
    c.s[quale].set(revisione);
    await actions.confronta(c);
  },
  confronta({ s, p }: Ctx) {
    if (!s.da.get() || !s.a.get() || s.da.get() >= s.a.get()) return;
    return s.confronto.run({ albero: p.albero.get(), da: s.da.get(), a: s.a.get() });
  },
};
export type Actions = Bound<typeof actions>;

export default component('storia-piano', {
  props, events, state, actions, view, styles,
  onConnect: (c, a) => a.carica(),
  onProps: (c, a) => a.carica(),
});
