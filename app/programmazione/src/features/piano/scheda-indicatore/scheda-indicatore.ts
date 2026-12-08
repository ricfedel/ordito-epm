// scheda-indicatore.ts — la finestra con la definizione di un indicatore: nome, unità, andamento, periodicità,
// decimali, base e tolleranza (il codice solo alla nascita: poi non cambia). La periodicità cambia solo finché i valori
// sono vuoti: lo dice il server.

import { component, event, prop, type Bound, type Context } from 'nucleo';
import { pianoApi, type IndicatoreDelPiano } from '@gen/api';
import 'ordito-base-ui/condivisi/finestra-modale/finestra-modale';
import indicatoreForm from './scheda-indicatore.form';
import view from './scheda-indicatore.view';

export const props = {
  aperta: prop.boolean(false),
  nodo: prop.string(''),
  /** Senza, un indicatore nuovo. */
  indicatore: prop.object<IndicatoreDelPiano | null>(null),
};
export const events = { salvato: event<IndicatoreDelPiano>(), chiusa: event() };

export const state = () => ({
  form: indicatoreForm.create(),
});
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  inizializza({ s, p }: Ctx) {
    if (!p.aperta.get()) return;
    const i = p.indicatore.get();
    s.form.reset(i
      ? { codice: i.codice, nome: i.nome, unita: i.unita, andamento: i.andamento, periodicita: i.periodicita, decimali: i.decimali, base: i.base ?? null, tolleranza: i.tolleranza }
      : { andamento: 'crescente', periodicita: 'annuale', decimali: 0, tolleranza: 0 });
  },
  async salva({ s, p, emit }: Ctx) {
    const i = p.indicatore.get();
    const esito = await s.form.submit(({ codice, ...resto }) => i
      ? pianoApi.pianoIndicatoreModifica({ id: i.id, body: { ...resto, base: resto.base ?? null } })
      : pianoApi.pianoIndicatoreCrea({ nodo: p.nodo.get(), body: { ...resto, codice: codice || null } }));
    if (esito.ok) emit('salvato', esito.data);
  },
  chiudi({ emit }: Ctx) {
    emit('chiusa');
  },
};
export type Actions = Bound<typeof actions>;

export default component('scheda-indicatore', {
  props, events, state, actions, view,
  onConnect: (c, a) => a.inizializza(),
  onProps: (c, a) => a.inizializza(),
});
