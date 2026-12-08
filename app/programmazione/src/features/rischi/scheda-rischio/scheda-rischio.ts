// scheda-rischio.ts — un rischio: il nodo, la categoria, il responsabile, la valutazione inerente e quella attuale
// (dall'ultimo riesame); i campi da cambiare e il riesame, per chi lo gestisce; le misure coi responsabili, le
// scadenze e gli stati (il responsabile di una misura ne cambia lo stato); i riesami; chiudi e riapri col motivo. Ogni
// comando rilegge il rischio.

import { component, computed, prop, signal, task, type Bound, type Context, type Props } from 'nucleo';
import { elementiApi, rischiApi, type RischioDelRegistro, type StatoDellaMisura } from '@gen/api';
import { conLinguaDeiDati } from '../../piano';
import view from './scheda-rischio.view';
import styles from './scheda-rischio.css?inline';

export const props = {
  rischio: prop.string(),
};
export const events = {};

const nome = (d: Record<string, unknown>) => [d.cognome, d.nome].filter(Boolean).join(' ');

export interface Campi {
  titolo: string;
  descrizione: string;
  categoria: string;
  probabilita: string;
  impatto: string;
  responsabile: string;
}
export interface Riesame {
  probabilita: string;
  impatto: string;
  nota: string;
}
export interface Misura {
  descrizione: string;
  scadenza: string;
  responsabile: string;
}

export const state = (_: Props<typeof props>) => {
  const lettura = task(async (id: string, abort) => {
    const o = { signal: abort };
    const [rischio, matrice] = await Promise.all([
      rischiApi.rischiLeggi(await conLinguaDeiDati({ id }), o),
      rischiApi.rischiMatrice(await conLinguaDeiDati({}), o),
    ]);
    // Le persone, per scegliere i responsabili: chi non le legge sceglie senza.
    const persone = rischio.puoi.modificare
      ? await elementiApi.elenco({ collezione: 'persone', campi: 'cognome,nome', ordina: 'cognome', dimensione: 1000 }, o).then((x) => x.righe.map((p) => ({ id: p.id, nome: nome(p.dati) })), () => [])
      : [];
    return { rischio, matrice, persone };
  });
  return {
    lettura,
    rischio: computed(() => lettura.data.get()?.rischio),
    matrice: computed(() => lettura.data.get()?.matrice),
    persone: computed(() => lettura.data.get()?.persone ?? []),
    campi: signal<Campi>({ titolo: '', descrizione: '', categoria: '', probabilita: '', impatto: '', responsabile: '' }),
    riesame: signal<Riesame>({ probabilita: '', impatto: '', nota: '' }),
    misura: signal<Misura>({ descrizione: '', scadenza: '', responsabile: '' }),
    motivo: signal(''),
    comando: task((fare: () => Promise<RischioDelRegistro>) => fare()),
  };
};
export type State = ReturnType<typeof state>;
export type Ctx = Context<State, typeof props, typeof events>;

export const actions = {
  async carica({ s, p }: Ctx) {
    const esito = await s.lettura.run(p.rischio.get());
    if (!esito.ok) return;
    const r = esito.data.rischio;
    s.campi.set({
      titolo: r.titolo, descrizione: r.descrizione ?? '', categoria: r.categoria ?? '', probabilita: String(r.inerente.probabilita),
      impatto: String(r.inerente.impatto), responsabile: r.responsabile?.id ?? '',
    });
    const attuale = r.residuo ?? r.inerente;
    s.riesame.set({ probabilita: String(attuale.probabilita), impatto: String(attuale.impatto), nota: '' });
    s.misura.set({ descrizione: '', scadenza: '', responsabile: '' });
    s.motivo.set('');
  },
  campo({ s }: Ctx, chiave: keyof Campi, valore: string) {
    s.campi.set({ ...s.campi.get(), [chiave]: valore });
  },
  campoRiesame({ s }: Ctx, chiave: keyof Riesame, valore: string) {
    s.riesame.set({ ...s.riesame.get(), [chiave]: valore });
  },
  campoMisura({ s }: Ctx, chiave: keyof Misura, valore: string) {
    s.misura.set({ ...s.misura.get(), [chiave]: valore });
  },
  scriviMotivo({ s }: Ctx, motivo: string) {
    s.motivo.set(motivo);
  },
  /** Un comando: se riesce, il rischio si rilegge. */
  async esegui(c: Ctx, fare: () => Promise<RischioDelRegistro>) {
    const esito = await c.s.comando.run(fare);
    if (esito.ok) await actions.carica(c);
  },
  salva(c: Ctx) {
    const x = c.s.campi.get();
    // Il responsabile si manda solo a chi ha potuto sceglierlo.
    const responsabile = c.s.persone.get().length ? { responsabile: x.responsabile || null } : {};
    return actions.esegui(c, () => rischiApi.rischiModifica({ id: c.p.rischio.get(), body: {
      titolo: x.titolo, descrizione: x.descrizione || null, categoria: x.categoria || null,
      probabilita: Number(x.probabilita), impatto: Number(x.impatto), ...responsabile,
    } }));
  },
  riesamina(c: Ctx) {
    const x = c.s.riesame.get();
    return actions.esegui(c, () => rischiApi.rischiRiesame({ id: c.p.rischio.get(), body: { probabilita: Number(x.probabilita), impatto: Number(x.impatto), nota: x.nota || null } }));
  },
  aggiungiMisura(c: Ctx) {
    const x = c.s.misura.get();
    return actions.esegui(c, () => rischiApi.rischiMisuraCrea({ id: c.p.rischio.get(), body: { descrizione: x.descrizione, scadenza: x.scadenza || null, responsabile: x.responsabile || null } }));
  },
  statoMisura(c: Ctx, id: string, stato: StatoDellaMisura) {
    return actions.esegui(c, () => rischiApi.rischiMisuraModifica({ id, body: { stato } }));
  },
  chiudi(c: Ctx) {
    return actions.esegui(c, () => rischiApi.rischiChiudi({ id: c.p.rischio.get(), body: { motivo: c.s.motivo.get() } }));
  },
  riapri(c: Ctx) {
    return actions.esegui(c, () => rischiApi.rischiRiapri({ id: c.p.rischio.get(), body: { motivo: c.s.motivo.get() } }));
  },
};
export type Actions = Bound<typeof actions>;

export default component('scheda-rischio', {
  props, events, state, actions, view, styles,
  onConnect: (c, a) => a.carica(),
  onProps: (c, a) => a.carica(),
});
