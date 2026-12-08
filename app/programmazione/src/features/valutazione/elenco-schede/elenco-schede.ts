// elenco-schede.ts — le schede di valutazione di un esercizio (il più recente, se non se ne sceglie un altro): quelle
// che chi legge vede (tutte, o le sue come valutato o valutatore). Chi può crearle ha qui sotto la scheda nuova, con
// il modello, la persona e il valutatore.

import { component, computed, navigate, signal, task, type Bound, type Context } from 'nucleo';
import { elementiApi, valutazioneApi } from '@gen/api';
import { puo } from 'ordito-base-ui/condivisi/permessi';
import sessione from 'ordito-base-ui/stores/sessione';
import { conLinguaDeiDati } from '../../piano';
import schedaForm from './elenco-schede.form';
import view from './elenco-schede.view';
import styles from './elenco-schede.css?inline';

export const props = {};
export const events = {};

const nome = (d: Record<string, unknown>) => [d.cognome, d.nome].filter(Boolean).join(' ');

export const state = () => {
  const puoCreare = computed(() => puo(sessione.s.ruolo.get(), 'creare', '_valutazione'));
  const lettura = task(async (creare: boolean, abort) => {
    const o = { signal: abort };
    const [modelli, esercizi, persone] = await Promise.all([
      valutazioneApi.valutazioneModelli(await conLinguaDeiDati({}), o),
      elementiApi.elenco({ collezione: 'esercizi', campi: 'anno', ordina: '-anno', dimensione: 100 }, o),
      // Le persone servono solo a chi crea le schede: gli altri potrebbero non leggerle.
      creare ? elementiApi.elenco({ collezione: 'persone', campi: 'cognome,nome', ordina: 'cognome', dimensione: 1000 }, o) : null,
    ]);
    return {
      modelli,
      esercizi: esercizi.righe.map((e) => ({ id: e.id, anno: String(e.dati.anno ?? '') })),
      persone: (persone?.righe ?? []).map((p) => ({ id: p.id, nome: nome(p.dati) })),
    };
  });
  const schede = task(async (esercizio: string, abort) => valutazioneApi.valutazioneSchede(await conLinguaDeiDati({ esercizio }), { signal: abort }));
  return {
    lettura, schede, puoCreare,
    esercizio: signal(''),
    form: schedaForm.create(),
    esercizi: computed(() => lettura.data.get()?.esercizi ?? []),
    modelli: computed(() => lettura.data.get()?.modelli ?? []),
    persone: computed(() => lettura.data.get()?.persone ?? []),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  async carica(c: Ctx) {
    const esito = await c.s.lettura.run(c.s.puoCreare.get());
    if (!esito.ok) return;
    if (!c.s.esercizio.get() && esito.data.esercizi[0]) c.s.esercizio.set(esito.data.esercizi[0].id);
    const modelli = esito.data.modelli;
    if (modelli.length === 1) c.s.form.fields.modello.set(modelli[0]!.nome);
    await actions.schede(c);
  },
  schede({ s }: Ctx) {
    if (!s.esercizio.get()) return;
    return s.schede.run(s.esercizio.get());
  },
  scegliEsercizio(c: Ctx, id: string) {
    c.s.esercizio.set(id);
    return actions.schede(c);
  },
  async crea({ s }: Ctx) {
    s.form.fields.esercizio.set(s.esercizio.get());
    const esito = await s.form.submit((body) => valutazioneApi.valutazioneSchedaCrea({ body }));
    if (esito.ok) navigate(`/valutazione/${esito.data.id}`);
  },
};
export type Actions = Bound<typeof actions>;

export default component('elenco-schede', { props, events, state, actions, view, styles, onConnect: (c, a) => a.carica() });
