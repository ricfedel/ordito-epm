// indicatori-nodo.ts — gli indicatori di un nodo nella programmazione: la definizione di ognuno (che si corregge o si
// chiude), i target per periodo (che si scrivono uscendo dal campo), il consuntivo e lo stato in sola lettura. Ogni
// scrittura riuscita emette `cambiato`: la pagina rilegge.

import { component, event, prop, signal, task, type Bound, type Context } from 'nucleo';
import { pianoApi, type IndicatoreDelPiano, type NodoAlbero, type ValoreDelPeriodo } from '@gen/api';
import { daTesto } from '../piano.model';
import '../scheda-indicatore/scheda-indicatore';
import view from './indicatori-nodo.view';
import styles from './indicatori-nodo.css?inline';

export const props = {
  nodo: prop.object<NodoAlbero>(),
  indicatori: prop.object<readonly IndicatoreDelPiano[]>([]),
};
export const events = { cambiato: event() };

export const state = () => ({
  /** L'indicatore nella finestra: `undefined` a finestra chiusa, `null` per uno nuovo. */
  scheda: signal<IndicatoreDelPiano | null | undefined>(undefined),
  comando: task((fare: () => Promise<unknown>) => fare()),
});
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  apri({ s }: Ctx, indicatore: IndicatoreDelPiano | null) {
    s.scheda.set(indicatore);
  },
  chiudiScheda({ s }: Ctx) {
    s.scheda.set(undefined);
  },
  salvato({ s, emit }: Ctx) {
    s.scheda.set(undefined);
    emit('cambiato');
  },
  async chiudiIndicatore({ s, emit }: Ctx, id: string) {
    const esito = await s.comando.run(() => pianoApi.pianoIndicatoreChiudi({ id }));
    if (esito.ok) emit('cambiato');
  },
  /** Il target di un periodo: il resto del valore resta com'è. Uguale a prima, niente da scrivere. */
  async target({ s, emit }: Ctx, indicatore: IndicatoreDelPiano, valore: ValoreDelPeriodo, testo: string) {
    const target = daTesto(testo);
    if (target === (valore.target ?? null)) return;
    const body = { target, consuntivo: valore.consuntivo ?? null, motivazione: valore.motivazione ?? null };
    const esito = await s.comando.run(() => pianoApi.pianoValoreScrivi({ id: indicatore.id, periodo: valore.periodo, body }));
    if (esito.ok) emit('cambiato');
  },
};
export type Actions = Bound<typeof actions>;

export default component('indicatori-nodo', { props, events, state, actions, view, styles });
