// registro-rischi.ts — il registro dei rischi di un esercizio (il più recente, se non se ne sceglie un altro): la
// mappa probabilità × impatto dei rischi aperti, inerente o attuale, e l'elenco coi livelli e le misure. Chi legge solo
// i suoi (ne è responsabile, o di una misura) vede l'elenco senza la mappa. Chi può creare ha il rischio nuovo, su un
// nodo aperto di un albero dell'esercizio.

import { component, computed, navigate, signal, task, type Bound, type Context } from 'nucleo';
import { alberiApi, elementiApi, rischiApi, type NodoAlbero } from '@gen/api';
import { puo } from 'ordito-base-ui/condivisi/permessi';
import sessione from 'ordito-base-ui/stores/sessione';
import { conLinguaDeiDati } from '../../piano';
import view from './registro-rischi.view';
import styles from './registro-rischi.css?inline';

export const props = {};
export const events = {};

const nome = (d: Record<string, unknown>) => [d.cognome, d.nome].filter(Boolean).join(' ');

export interface NuovoInBozza {
  nodo: string;
  titolo: string;
  categoria: string;
  probabilita: string;
  impatto: string;
  responsabile: string;
}
const vuoto = (): NuovoInBozza => ({ nodo: '', titolo: '', categoria: '', probabilita: '', impatto: '', responsabile: '' });

export const state = () => {
  const puoLeggere = computed(() => puo(sessione.s.ruolo.get(), 'leggere', '_rischi'));
  const puoCreare = computed(() => puo(sessione.s.ruolo.get(), 'creare', '_rischi'));
  const lettura = task(async (creare: boolean, abort) => {
    const o = { signal: abort };
    const [matrice, esercizi, persone] = await Promise.all([
      rischiApi.rischiMatrice(await conLinguaDeiDati({}), o),
      elementiApi.elenco({ collezione: 'esercizi', campi: 'anno', ordina: '-anno', dimensione: 100 }, o),
      creare ? elementiApi.elenco({ collezione: 'persone', campi: 'cognome,nome', ordina: 'cognome', dimensione: 1000 }, o) : null,
    ]);
    return {
      matrice,
      esercizi: esercizi.righe.map((e) => ({ id: e.id, anno: String(e.dati.anno ?? '') })),
      persone: (persone?.righe ?? []).map((p) => ({ id: p.id, nome: nome(p.dati) })),
    };
  });
  /** I rischi, la mappa (a chi legge tutto) e i nodi aperti (a chi crea), dell'esercizio. */
  const esercizio = task(async (q: { esercizio: string; leggere: boolean; creare: boolean }, abort) => {
    const o = { signal: abort };
    const [rischi, mappa, nodi] = await Promise.all([
      rischiApi.rischiElenco(await conLinguaDeiDati({ esercizio: q.esercizio }), o),
      q.leggere ? rischiApi.rischiMappa({ esercizio: q.esercizio }, o) : null,
      q.creare ? nodiAperti(q.esercizio, abort) : [],
    ]);
    return { rischi, mappa, nodi };
  });
  return {
    lettura, esercizio, puoLeggere, puoCreare,
    scelto: signal(''),
    vista: signal<'attuali' | 'inerenti'>('attuali'),
    nuovo: signal<NuovoInBozza>(vuoto()),
    creazione: task((body: Parameters<typeof rischiApi.rischiCrea>[0]['body']) => rischiApi.rischiCrea({ body })),
    matrice: computed(() => lettura.data.get()?.matrice),
    esercizi: computed(() => lettura.data.get()?.esercizi ?? []),
    persone: computed(() => lettura.data.get()?.persone ?? []),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

/** I nodi aperti degli alberi dell'esercizio, coi titoli. */
async function nodiAperti(esercizio: string, abort: AbortSignal): Promise<NodoAlbero[]> {
  const alberi = await alberiApi.alberiElenco({ esercizio }, { signal: abort });
  const letti = await Promise.all(alberi.map(async (a) => alberiApi.alberiLeggi(await conLinguaDeiDati({ id: a.id }), { signal: abort })));
  return letti.flatMap((l) => l.nodi.filter((n) => !n.chiusoIl));
}

export const actions = {
  async carica(c: Ctx) {
    const esito = await c.s.lettura.run(c.s.puoCreare.get());
    if (!esito.ok) return;
    if (!c.s.scelto.get() && esito.data.esercizi[0]) c.s.scelto.set(esito.data.esercizi[0].id);
    await actions.leggiEsercizio(c);
  },
  leggiEsercizio({ s }: Ctx) {
    if (!s.scelto.get()) return;
    return s.esercizio.run({ esercizio: s.scelto.get(), leggere: s.puoLeggere.get(), creare: s.puoCreare.get() });
  },
  scegliEsercizio(c: Ctx, id: string) {
    c.s.scelto.set(id);
    return actions.leggiEsercizio(c);
  },
  vista({ s }: Ctx, v: 'attuali' | 'inerenti') {
    s.vista.set(v);
  },
  scrivi({ s }: Ctx, campo: keyof NuovoInBozza, valore: string) {
    s.nuovo.set({ ...s.nuovo.get(), [campo]: valore });
  },
  async crea({ s }: Ctx) {
    const n = s.nuovo.get();
    const esito = await s.creazione.run({
      nodo: n.nodo, titolo: n.titolo, categoria: n.categoria || null, probabilita: Number(n.probabilita), impatto: Number(n.impatto),
      responsabile: n.responsabile || null,
    });
    if (esito.ok) navigate(`/rischi/${esito.data.id}`);
  },
};
export type Actions = Bound<typeof actions>;

export default component('registro-rischi', { props, events, state, actions, view, styles, onConnect: (c, a) => a.carica() });
