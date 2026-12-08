// variazioni-piano.ts — le variazioni di un albero: a sinistra l'elenco (numero, nome, stato), e una variazione nuova
// col nome e l'atto; a destra la variazione scelta con le sue proposte in ordine, descritte coi nomi dell'albero. Finché
// è aperta si aggiungono e si tolgono proposte, si approva (tutto in una revisione) o si respinge col motivo.

import { component, computed, prop, signal, task, type Bound, type Context, type Props } from 'nucleo';
import { alberiApi, pianoApi, type VariazioneDelPiano } from '@gen/api';
import 'ordito-base-ui/condivisi/finestra-modale/finestra-modale';
import '../proposta-variazione/proposta-variazione';
import type { Contesto } from '../variazioni.model';
import view from './variazioni-piano.view';
import styles from './variazioni-piano.css?inline';
import { conLinguaDeiDati } from '../lingua-dei-dati';

export const props = {
  albero: prop.string(),
};
export const events = {};

export const state = (_: Props<typeof props>) => {
  const lettura = task(async (albero: string, abort) => {
    const o = { signal: abort };
    const [letto, tipi, piano, variazioni] = await Promise.all([
      alberiApi.alberiLeggi(await conLinguaDeiDati({ id: albero }), o), alberiApi.alberiTipi(await conLinguaDeiDati({}), o), pianoApi.pianoDellAlbero({ albero }, o), pianoApi.pianoVariazioni({ albero }, o),
    ]);
    return { letto, tipo: tipi.find((t) => t.nome === letto.albero.tipo) ?? null, piano, variazioni };
  });
  const scelta = signal<string | null>(null);
  const variazioni = computed(() => lettura.data.get()?.variazioni ?? []);
  const variazione = computed(() => variazioni.get().find((v) => v.id === scelta.get()) ?? variazioni.get()[0] ?? null);
  return {
    lettura, scelta, variazioni, variazione,
    contesto: computed<Contesto>(() => ({
      nodi: lettura.data.get()?.letto.nodi ?? [], indicatori: lettura.data.get()?.piano ?? [], proposte: variazione.get()?.proposte ?? [],
    })),
    nome: signal(''),
    atto: signal(''),
    comando: task((fare: () => Promise<unknown>) => fare()),
    proponendo: signal(false),
    respingendo: signal(false),
    motivo: signal(''),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  carica({ s, p }: Ctx) {
    return s.lettura.run(p.albero.get());
  },
  scegli({ s }: Ctx, id: string) {
    s.scelta.set(id);
  },
  /** Esegue un comando che restituisce la variazione, la sceglie e rilegge. */
  async esegui(c: Ctx, fare: () => Promise<VariazioneDelPiano>) {
    const esito = await c.s.comando.run(fare);
    if (!esito.ok) return false;
    c.s.scelta.set((esito.data as VariazioneDelPiano).id);
    await actions.carica(c);
    return true;
  },
  async crea(c: Ctx) {
    const nome = c.s.nome.get().trim();
    if (!nome) return;
    const atto = c.s.atto.get().trim() || null;
    if (await actions.esegui(c, () => pianoApi.pianoVariazioneCrea({ albero: c.p.albero.get(), body: { nome, atto } }))) {
      c.s.nome.set('');
      c.s.atto.set('');
    }
  },
  togli(c: Ctx, proposta: string) {
    const v = c.s.variazione.get();
    if (v) return actions.esegui(c, () => pianoApi.pianoVariazioneTogli({ id: v.id, proposta }));
  },
  approva(c: Ctx) {
    const v = c.s.variazione.get();
    if (v) return actions.esegui(c, () => pianoApi.pianoVariazioneApprova({ id: v.id }));
  },
  apriProposta({ s }: Ctx) {
    s.proponendo.set(true);
  },
  chiudiProposta({ s }: Ctx) {
    s.proponendo.set(false);
  },
  async proposta(c: Ctx) {
    c.s.proponendo.set(false);
    await actions.carica(c);
  },
  apriRespingi({ s }: Ctx) {
    s.motivo.set('');
    s.respingendo.set(true);
  },
  chiudiRespingi({ s }: Ctx) {
    s.respingendo.set(false);
  },
  async respingi(c: Ctx) {
    const v = c.s.variazione.get();
    const motivo = c.s.motivo.get().trim();
    if (!v || !motivo) return;
    if (await actions.esegui(c, () => pianoApi.pianoVariazioneRespingi({ id: v.id, body: { motivo } }))) c.s.respingendo.set(false);
  },
};
export type Actions = Bound<typeof actions>;

export default component('variazioni-piano', {
  props, events, state, actions, view, styles,
  onConnect: (c, a) => a.carica(),
  onProps: (c, a) => a.carica(),
});
