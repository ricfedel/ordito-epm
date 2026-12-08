// proposta-variazione.ts — la finestra che aggiunge una proposta a una variazione: si sceglie il tipo, poi il nodo o
// l'indicatore (anche quelli che nascono nella variazione) e ciò che cambia. Il server prova la proposta con tutte le
// altre: se non va, l'errore resta nella finestra e la proposta non entra.

import { component, event, prop, signal, task, type Bound, type Context } from 'nucleo';
import { pianoApi, type TipoAlbero, type VariazioneDelPiano } from '@gen/api';
import 'ordito-base-ui/condivisi/finestra-modale/finestra-modale';
import { bozzaVuota, proposta, type Bozza, type Contesto } from '../variazioni.model';
import view from './proposta-variazione.view';

export const props = {
  aperta: prop.boolean(false),
  variazione: prop.string(''),
  contesto: prop.object<Contesto>({ nodi: [], indicatori: [], proposte: [] }),
  tipo: prop.object<TipoAlbero | null>(null),
};
export const events = { proposta: event<VariazioneDelPiano>(), chiusa: event() };

export const state = () => ({
  bozza: signal<Bozza>(bozzaVuota()),
  salvataggio: task((q: { id: string; body: Parameters<typeof pianoApi.pianoVariazioneProponi>[0]['body'] }) => pianoApi.pianoVariazioneProponi(q)),
});
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  inizializza({ s, p }: Ctx) {
    if (!p.aperta.get()) return;
    s.bozza.set({ ...bozzaVuota(), collezione: p.tipo.get()?.scala[0]?.collezione ?? '' });
    s.salvataggio.reset();
  },
  cambia({ s }: Ctx, campo: keyof Bozza, valore: string) {
    s.bozza.set({ ...s.bozza.get(), [campo]: valore });
  },
  async salva({ s, p, emit }: Ctx) {
    const nodi = p.contesto.get().nodi;
    const scala = p.tipo.get()?.scala ?? [];
    const b = s.bozza.get();
    // Per cambiare il titolo vale la collezione del nodo scelto.
    const collezione = b.tipo === 'elemento' ? (nodi.find((n) => n.id === b.nodo)?.collezione ?? '') : b.collezione;
    const body = proposta({ ...b, collezione }, (id) => nodi.find((n) => n.id === id)?.elemento, (c) => scala.find((x) => x.collezione === c)?.titolo ?? 'titolo');
    const esito = await s.salvataggio.run({ id: p.variazione.get(), body });
    if (esito.ok) emit('proposta', esito.data);
  },
  chiudi({ emit }: Ctx) {
    emit('chiusa');
  },
};
export type Actions = Bound<typeof actions>;

export default component('proposta-variazione', {
  props, events, state, actions, view,
  onConnect: (c, a) => a.inizializza(),
  onProps: (c, a) => a.inizializza(),
});
