// scheda-valutazione.ts — una scheda di valutazione: chi è valutato e da chi, lo stato, il punteggio (provvisorio
// fino alla valutazione); gli obiettivi coi pesi e il raggiungimento, scelti in bozza fra i nodi del piano che
// portano indicatori; i punteggi delle voci sulla scala, dati dal valutatore a scheda assegnata; il conto per parte; i
// comandi che il server dice possibili (assegna, valuta con la nota, riapri col motivo, la presa visione col
// commento). Ogni comando rilegge la scheda.

import { component, computed, prop, signal, task, type Bound, type Context, type Props } from 'nucleo';
import { alberiApi, valutazioneApi, type SchedaDiValutazione } from '@gen/api';
import { conLinguaDeiDati } from '../../piano';
import { candidati, obiettiviDaSalvare, vociDaSalvare, type ObiettivoInBozza, type PunteggioInBozza } from '../valutazione.model';
import view from './scheda-valutazione.view';
import styles from './scheda-valutazione.css?inline';

export const props = {
  scheda: prop.string(),
};
export const events = {};

export const state = (_: Props<typeof props>) => {
  const lettura = task(async (id: string, abort) => {
    const o = { signal: abort };
    const scheda = await valutazioneApi.valutazioneScheda(await conLinguaDeiDati({ id }), o);
    // I candidati servono solo a chi sceglie gli obiettivi.
    if (!scheda.puoi.obiettivi) return { scheda, candidati: [] };
    const [alberi, tipi] = await Promise.all([alberiApi.alberiElenco({ esercizio: scheda.esercizio }, o), alberiApi.alberiTipi(await conLinguaDeiDati({}), o)]);
    const letti = await Promise.all(alberi.map(async (al) => ({
      letto: await alberiApi.alberiLeggi(await conLinguaDeiDati({ id: al.id }), o),
      tipo: tipi.find((x) => x.nome === al.tipo),
    })));
    return { scheda, candidati: candidati(letti) };
  });
  const scheda = computed(() => lettura.data.get()?.scheda);
  return {
    lettura, scheda,
    candidati: computed(() => lettura.data.get()?.candidati ?? []),
    obiettivi: signal<ObiettivoInBozza[]>([]),
    voci: signal<Map<string, PunteggioInBozza>>(new Map()),
    /** La nota, il motivo o il commento del prossimo comando. */
    testo: signal(''),
    /** Un errore delle bozze, prima di chiamare il server. */
    avviso: signal<string | null>(null),
    comando: task((fare: () => Promise<SchedaDiValutazione>) => fare()),
    comportamenti: computed(() => scheda.get()?.modello.parti.find((p) => p.tipo === 'comportamenti')),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

const etichettaNodo = (n: { posizione: string; titolo?: string | null; codice: string }) => `${n.posizione} ${n.titolo ?? n.codice}`;

export const actions = {
  async carica({ s, p }: Ctx) {
    const esito = await s.lettura.run(p.scheda.get());
    if (!esito.ok) return;
    const sc = esito.data.scheda;
    s.obiettivi.set(sc.obiettivi.map((o) => ({ nodo: o.nodo, etichetta: etichettaNodo(o), peso: String(o.peso).replace('.', ',') })));
    s.voci.set(new Map(sc.voci.map((v) => [v.codice, { punteggio: v.punteggio === null || v.punteggio === undefined ? '' : String(v.punteggio).replace('.', ','), nota: v.nota ?? '' }])));
    s.testo.set('');
    s.avviso.set(null);
  },
  aggiungiObiettivo({ s }: Ctx, nodo: string) {
    const n = s.candidati.get().find((x) => x.id === nodo);
    if (!n || s.obiettivi.get().some((o) => o.nodo === nodo)) return;
    s.obiettivi.set([...s.obiettivi.get(), { nodo, etichetta: etichettaNodo(n), peso: '1' }]);
  },
  togliObiettivo({ s }: Ctx, nodo: string) {
    s.obiettivi.set(s.obiettivi.get().filter((o) => o.nodo !== nodo));
  },
  peso({ s }: Ctx, nodo: string, peso: string) {
    s.obiettivi.set(s.obiettivi.get().map((o) => (o.nodo === nodo ? { ...o, peso } : o)));
  },
  voce({ s }: Ctx, codice: string, campo: keyof PunteggioInBozza, valore: string) {
    const voci = new Map(s.voci.get());
    voci.set(codice, { ...(voci.get(codice) ?? { punteggio: '', nota: '' }), [campo]: valore });
    s.voci.set(voci);
  },
  scriviTesto({ s }: Ctx, testo: string) {
    s.testo.set(testo);
  },
  /** Un comando: se riesce, la scheda si rilegge. */
  async esegui(c: Ctx, fare: () => Promise<SchedaDiValutazione>) {
    c.s.avviso.set(null);
    const esito = await c.s.comando.run(fare);
    if (esito.ok) await actions.carica(c);
  },
  salvaObiettivi(c: Ctx) {
    const r = obiettiviDaSalvare(c.s.obiettivi.get());
    if ('errore' in r) return c.s.avviso.set(r.errore);
    return actions.esegui(c, () => valutazioneApi.valutazioneObiettivi({ id: c.p.scheda.get(), body: r.corpo }));
  },
  salvaVoci(c: Ctx) {
    const parte = c.s.comportamenti.get();
    if (!parte?.scala) return;
    const etichetta = (codice: string) => parte.voci?.find((v) => v.codice === codice)?.etichetta ?? codice;
    const r = vociDaSalvare(c.s.voci.get(), parte.scala, etichetta);
    if ('errore' in r) return c.s.avviso.set(r.errore);
    return actions.esegui(c, () => valutazioneApi.valutazioneVoci({ id: c.p.scheda.get(), body: r.corpo }));
  },
  transita(c: Ctx, azione: 'assegna' | 'valuta' | 'riapri' | 'chiudi') {
    const id = c.p.scheda.get();
    const testo = c.s.testo.get().trim() || null;
    const fare = {
      assegna: () => valutazioneApi.valutazioneAssegna({ id, body: {} }),
      valuta: () => valutazioneApi.valutazioneValuta({ id, body: { nota: testo } }),
      riapri: () => valutazioneApi.valutazioneRiapri({ id, body: { motivo: testo } }),
      chiudi: () => valutazioneApi.valutazioneChiudi({ id, body: { commento: testo } }),
    }[azione];
    return actions.esegui(c, fare);
  },
};
export type Actions = Bound<typeof actions>;

export default component('scheda-valutazione', {
  props, events, state, actions, view, styles,
  onConnect: (c, a) => a.carica(),
  onProps: (c, a) => a.carica(),
});
