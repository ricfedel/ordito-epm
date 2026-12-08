// scelta-piano.ts — i piani: gli alberi degli esercizi, con il loro tipo e quanti nodi hanno; da qui la programmazione
// e la consuntivazione di ognuno, e un albero nuovo per un tipo e un esercizio.

import { component, computed, task, type Bound, type Context } from 'nucleo';
import { alberiApi, elementiApi } from '@gen/api';
import alberoForm from './scelta-piano.form';
import view from './scelta-piano.view';
import styles from './scelta-piano.css?inline';
import { conLinguaDeiDati } from '../lingua-dei-dati';

export const props = {};
export const events = {};

export const state = () => {
  const lettura = task(async (_: void, abort) => {
    const o = { signal: abort };
    const [alberi, tipi, esercizi] = await Promise.all([
      alberiApi.alberiElenco({}, o),
      alberiApi.alberiTipi(await conLinguaDeiDati({}), o),
      elementiApi.elenco({ collezione: 'esercizi', campi: 'anno', ordina: '-anno', dimensione: 100 }, o),
    ]);
    return { alberi, tipi, esercizi: esercizi.righe.map((e) => ({ id: e.id, anno: String(e.dati.anno ?? '') })) };
  });
  return {
    lettura,
    form: alberoForm.create(),
    alberi: computed(() => lettura.data.get()?.alberi ?? []),
    tipi: computed(() => lettura.data.get()?.tipi ?? []),
    esercizi: computed(() => lettura.data.get()?.esercizi ?? []),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  carica({ s }: Ctx) {
    return s.lettura.run();
  },
  async crea(c: Ctx) {
    const esito = await c.s.form.submit((body) => alberiApi.alberiCrea({ body }));
    if (esito.ok) {
      c.s.form.reset();
      await actions.carica(c);
    }
  },
};
export type Actions = Bound<typeof actions>;

export default component('scelta-piano', { props, events, state, actions, view, styles, onConnect: (c, a) => a.carica() });
