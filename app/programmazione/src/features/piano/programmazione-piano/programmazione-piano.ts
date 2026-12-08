// programmazione-piano.ts — la programmazione di un albero: i nodi a sinistra, nell'ordine delle posizioni e rientrati
// per profondità; a destra il nodo scelto, coi suoi indicatori (se la scala ne porta) e i comandi per aggiungere un
// nodo sotto o chiuderlo. Ogni cambio rilegge l'albero e il piano.

import { component, computed, prop, signal, task, type Bound, type Context, type Props } from 'nucleo';
import { alberiApi, pianoApi, type NodoAlbero } from '@gen/api';
import { tipoDelNodo } from '../piano.model';
import { conLinguaDeiDati } from '../lingua-dei-dati';
import '../nuovo-nodo/nuovo-nodo';
import '../indicatori-nodo/indicatori-nodo';
import view from './programmazione-piano.view';
import styles from './programmazione-piano.css?inline';

export const props = {
  albero: prop.string(),
};
export const events = {};

export const state = (_: Props<typeof props>) => {
  const lettura = task(async (albero: string, abort) => {
    const o = { signal: abort };
    const [letto, tipi, piano] = await Promise.all([
      alberiApi.alberiLeggi(await conLinguaDeiDati({ id: albero }), o),
      alberiApi.alberiTipi(await conLinguaDeiDati({}), o),
      pianoApi.pianoDellAlbero({ albero }, o),
    ]);
    return { letto, tipo: tipi.find((t) => t.nome === letto.albero.tipo), piano };
  });
  const scelto = signal<string | null>(null);
  const nodi = computed(() => lettura.data.get()?.letto.nodi ?? []);
  const nodo = computed(() => nodi.get().find((n) => n.id === scelto.get()) ?? null);
  return {
    lettura, scelto, nodi, nodo,
    tipo: computed(() => lettura.data.get()?.tipo),
    /** Il padre del nodo da aggiungere: `undefined` a finestra chiusa, `null` per una radice. */
    aggiunta: signal<NodoAlbero | null | undefined>(undefined),
    comando: task((fare: () => Promise<unknown>) => fare()),
    indicatori: computed(() => (lettura.data.get()?.piano ?? []).filter((i) => i.nodo === scelto.get())),
    portaIndicatori: computed(() => {
      const n = nodo.get();
      return n ? (tipoDelNodo(lettura.data.get()?.tipo, n)?.indicatori ?? false) : false;
    }),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  carica({ s, p }: Ctx) {
    return s.lettura.run(p.albero.get());
  },
  scegli({ s }: Ctx, id: string) {
    s.scelto.set(id);
  },
  apriAggiunta({ s }: Ctx, padre: NodoAlbero | null) {
    s.aggiunta.set(padre);
  },
  chiudiAggiunta({ s }: Ctx) {
    s.aggiunta.set(undefined);
  },
  async aggiunto(c: Ctx, nodo: string) {
    c.s.aggiunta.set(undefined);
    await actions.carica(c);
    c.s.scelto.set(nodo);
  },
  async chiudiNodo(c: Ctx, nodo: string) {
    const esito = await c.s.comando.run(() => alberiApi.alberiNodoChiudi({ nodo }));
    if (esito.ok) await actions.carica(c);
  },
};
export type Actions = Bound<typeof actions>;

export default component('programmazione-piano', {
  props, events, state, actions, view, styles,
  onConnect: (c, a) => a.carica(),
  onProps: (c, a) => a.carica(),
});
