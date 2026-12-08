// nuovo-nodo.ts — la finestra che aggiunge un nodo: si sceglie la collezione fra quelle che la scala ammette sotto il
// padre, si scrive il titolo; nasce l'elemento (dell'esercizio dell'albero, se la collezione ne ha il campo), poi il
// nodo che lo porta.

import { component, event, prop, signal, task, type Bound, type Context } from 'nucleo';
import { alberiApi, elementiApi, type NodoAlbero, type TipoDiNodo } from '@gen/api';
import modello from 'ordito-dati-ui/stores/modello';
import 'ordito-base-ui/condivisi/finestra-modale/finestra-modale';
import view from './nuovo-nodo.view';

export const props = {
  aperta: prop.boolean(false),
  albero: prop.string(''),
  esercizio: prop.string(''),
  /** Senza, il nodo nasce in radice. */
  padre: prop.object<NodoAlbero | null>(null),
  /** Le collezioni ammesse sotto il padre. */
  scala: prop.object<readonly TipoDiNodo[]>([]),
};
export const events = { aggiunto: event<string>(), chiusa: event() };

export const state = () => ({
  collezione: signal(''),
  titolo: signal(''),
  salvataggio: task(async (q: { albero: string; esercizio: string; padre: string | null; tipo: TipoDiNodo; titolo: string }) => {
    const conEsercizio = modello.s.collezioni.get().get(q.tipo.collezione)?.campi.some((f) => f.nome === 'esercizio') ?? false;
    const dati = { [q.tipo.titolo ?? 'titolo']: q.titolo, ...(conEsercizio ? { esercizio: q.esercizio } : {}) };
    const elemento = await elementiApi.crea({ collezione: q.tipo.collezione, body: { dati } });
    return alberiApi.alberiNodoCrea({ id: q.albero, body: { elemento: elemento.id, padre: q.padre } });
  }),
});
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  inizializza({ s, p }: Ctx) {
    if (!p.aperta.get()) return;
    s.collezione.set(p.scala.get()[0]?.collezione ?? '');
    s.titolo.set('');
    s.salvataggio.reset();
  },
  async salva({ s, p, emit }: Ctx) {
    const tipo = p.scala.get().find((t) => t.collezione === s.collezione.get());
    if (!tipo || !s.titolo.get().trim()) return;
    const esito = await s.salvataggio.run({
      albero: p.albero.get(), esercizio: p.esercizio.get(), padre: p.padre.get()?.id ?? null, tipo, titolo: s.titolo.get().trim(),
    });
    if (esito.ok) emit('aggiunto', esito.data.id);
  },
  chiudi({ emit }: Ctx) {
    emit('chiusa');
  },
};
export type Actions = Bound<typeof actions>;

export default component('nuovo-nodo', {
  props, events, state, actions, view,
  onConnect: (c, a) => a.inizializza(),
  onProps: (c, a) => a.inizializza(),
});
