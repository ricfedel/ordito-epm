// variazioni.model.ts — le funzioni pure delle variazioni, della storia e della relazione: i nomi dei tipi di proposta,
// la descrizione di una proposta coi nomi dell'albero, la bozza della finestra che diventa una proposta, le scelte dei
// bersagli (quelli che ci sono e quelli che nascono nella variazione), i campi del confronto e i cambi della storia di
// un nodo. Senza stato.

import { frase, t, traduci } from 'nucleo';
import type { CambioDelNodo, CampoDelPiano, IndicatoreDelPiano, NodoAlbero, PropostaDiVariazione, PropostaNellaVariazione, TipoDiProposta } from '@gen/api';
import { daTesto, STATI } from './piano.model';

export const TIPI: Record<TipoDiProposta, string> = {
  elemento: frase('Cambia il titolo di un nodo'),
  nodo_nuovo: frase('Nodo nuovo'),
  nodo_chiuso: frase('Chiudi un nodo'),
  indicatore_nuovo: frase('Indicatore nuovo'),
  indicatore_modifica: frase('Cambia un indicatore'),
  indicatore_chiuso: frase('Chiudi un indicatore'),
  target: frase('Cambia un target'),
  peso_nodo: frase('Cambia il peso di un nodo'),
};

export const STATI_VARIAZIONE = {
  aperta: { etichetta: frase('Aperta'), classe: 'stato aspetta' },
  approvata: { etichetta: frase('Approvata'), classe: 'stato ok' },
  respinta: { etichetta: frase('Respinta'), classe: 'stato male' },
} as const;

/** Quello che serve per dare un nome a nodi e indicatori, anche a quelli che nascono nella variazione. */
export interface Contesto {
  readonly nodi: readonly NodoAlbero[];
  readonly indicatori: readonly IndicatoreDelPiano[];
  readonly proposte: readonly PropostaNellaVariazione[];
}

const titoloProposto = (p: PropostaDiVariazione): string => String(Object.values(p.dati ?? {})[0] ?? '');

/** Il nome di un nodo, o del nodo nato in una proposta. */
export const nomeNodo = (c: Contesto, id: string | null | undefined): string => {
  if (!id) return t('radice');
  const n = c.nodi.find((x) => x.id === id);
  if (n) return `${n.posizione} ${n.titolo ?? n.codice}`;
  const p = c.proposte.find((x) => x.id === id);
  return p ? t('«{titolo}» (nuovo)', { titolo: titoloProposto(p.proposta) }) : '?';
};

/** Il nome di un indicatore, o dell'indicatore nato in una proposta. */
export const nomeIndicatore = (c: Contesto, id: string | null | undefined): string => {
  const i = c.indicatori.find((x) => x.id === id);
  if (i) return `${nomeNodo(c, i.nodo)} · ${i.codice} ${i.nome}`;
  const p = c.proposte.find((x) => x.id === id);
  return p?.proposta.indicatore ? t('«{nome}» (nuovo)', { nome: p.proposta.indicatore.nome }) : '?';
};

/** Una riga che dice che cosa fa la proposta. */
export const descrivi = (c: Contesto, p: PropostaDiVariazione): string => {
  switch (p.tipo) {
    case 'elemento': {
      const n = c.nodi.find((x) => x.elemento === p.bersaglio);
      return t('{nodo}: titolo «{titolo}»', { nodo: n ? nomeNodo(c, n.id) : nomeNodo(c, p.bersaglio), titolo: titoloProposto(p) });
    }
    case 'nodo_nuovo': return t('Nodo nuovo «{titolo}» sotto {padre}', { titolo: titoloProposto(p), padre: nomeNodo(c, p.padre) });
    case 'nodo_chiuso': return t('Si chiude {nodo}', { nodo: nomeNodo(c, p.bersaglio) });
    case 'indicatore_nuovo': return t('Indicatore nuovo «{nome}» su {nodo}', { nome: p.indicatore?.nome ?? '', nodo: nomeNodo(c, p.bersaglio) });
    case 'indicatore_modifica': return t('Cambia {indicatore}: {campi}', { indicatore: nomeIndicatore(c, p.bersaglio), campi: Object.keys(p.modifica ?? {}).join(', ') });
    case 'indicatore_chiuso': return t('Si chiude {indicatore}', { indicatore: nomeIndicatore(c, p.bersaglio) });
    case 'target': return t('{indicatore}, periodo {periodo}: target {target}', { indicatore: nomeIndicatore(c, p.bersaglio), periodo: String(p.periodo ?? ''), target: String(p.target ?? t('vuoto')) });
    case 'peso_nodo': return t('{nodo}: peso {peso}', { nodo: nomeNodo(c, p.bersaglio), peso: String(p.peso ?? '') });
  }
};

/** Le scelte di un bersaglio: quelli che ci sono, aperti, e quelli che nascono nelle proposte. */
export const nodiScelti = (c: Contesto): { valore: string; etichetta: string }[] => [
  ...c.nodi.filter((n) => !n.chiusoIl).map((n) => ({ valore: n.id, etichetta: nomeNodo(c, n.id) })),
  ...c.proposte.filter((p) => p.proposta.tipo === 'nodo_nuovo').map((p) => ({ valore: p.id, etichetta: nomeNodo(c, p.id) })),
];
export const indicatoriScelti = (c: Contesto): { valore: string; etichetta: string }[] => [
  ...c.indicatori.filter((i) => !i.chiuso).map((i) => ({ valore: i.id, etichetta: nomeIndicatore(c, i.id) })),
  ...c.proposte.filter((p) => p.proposta.tipo === 'indicatore_nuovo').map((p) => ({ valore: p.id, etichetta: nomeIndicatore(c, p.id) })),
];

/** La bozza della finestra: tutti testi, come li scrive chi propone. */
export interface Bozza {
  tipo: TipoDiProposta;
  nodo: string;
  indicatore: string;
  collezione: string;
  titolo: string;
  nome: string;
  andamento: string;
  periodicita: string;
  periodo: string;
  numero: string;
}
export const bozzaVuota = (): Bozza => ({
  tipo: 'nodo_nuovo', nodo: '', indicatore: '', collezione: '', titolo: '', nome: '', andamento: 'crescente', periodicita: 'annuale', periodo: '1', numero: '',
});

/** La proposta dalla bozza; `elementoDi` dà l'elemento di un nodo che c'è, `campoTitolo` il campo del titolo. */
export const proposta = (b: Bozza, elementoDi: (nodo: string) => string | undefined, campoTitolo: (collezione: string) => string): PropostaDiVariazione => {
  const numero = daTesto(b.numero);
  switch (b.tipo) {
    case 'elemento': {
      const elemento = elementoDi(b.nodo) ?? b.nodo;
      return { tipo: b.tipo, bersaglio: elemento, dati: { [campoTitolo(b.collezione)]: b.titolo.trim() } };
    }
    case 'nodo_nuovo': return { tipo: b.tipo, collezione: b.collezione, padre: b.nodo || null, dati: { [campoTitolo(b.collezione)]: b.titolo.trim() } };
    case 'nodo_chiuso': return { tipo: b.tipo, bersaglio: b.nodo };
    case 'indicatore_nuovo': return {
      tipo: b.tipo, bersaglio: b.nodo,
      indicatore: { nome: b.nome.trim(), andamento: b.andamento as 'crescente', periodicita: b.periodicita as 'annuale', ...(numero !== null ? { peso: numero } : {}) },
    };
    case 'indicatore_modifica': return { tipo: b.tipo, bersaglio: b.indicatore, modifica: { ...(b.nome.trim() ? { nome: b.nome.trim() } : {}), ...(numero !== null ? { peso: numero } : {}) } };
    case 'indicatore_chiuso': return { tipo: b.tipo, bersaglio: b.indicatore };
    case 'target': return { tipo: b.tipo, bersaglio: b.indicatore, periodo: Number(b.periodo) || 1, target: numero };
    case 'peso_nodo': return { tipo: b.tipo, bersaglio: b.nodo, peso: numero ?? 1 };
  }
};

/** Il nome di un campo del confronto. */
export const CAMPI: Record<string, string> = {
  posizione: frase('Posizione'), padre: frase('Padre'), chiuso: frase('Chiuso'), peso: frase('Peso'), titolo: frase('Titolo'),
  codice: frase('Codice'), nome: frase('Nome'), unita: frase('Unità'), andamento: frase('Andamento'), periodicita: frase('Periodicità'),
  decimali: frase('Decimali'), base: frase('Base'), tolleranza: frase('Tolleranza'), target: frase('Target'),
  ordine: frase('Ordine'), consuntivo: frase('Consuntivo'), motivazione: frase('Motivazione'), stato: frase('Stato'),
  motivo: frase('Motivo'), _stato: frase('Stato'),
};
export const nomeCampo = (c: CampoDelPiano): string =>
  `${CAMPI[c.campo] ? traduci(CAMPI[c.campo]!) : c.campo}${c.periodo ? ` (${t('periodo {periodo}', { periodo: String(c.periodo) })})` : ''}`;

/** Un valore del confronto, da leggere. */
export const leggibile = (v: unknown): string => {
  if (v === null || v === undefined || v === '') return '—';
  if (v === true) return t('sì');
  if (v === false) return t('no');
  if (typeof v === 'number') return v.toLocaleString('it-IT');
  return typeof v === 'string' ? v : JSON.stringify(v);
};

/** Un cambio della storia di un nodo, in parole: di che cosa (l'indicatore col codice), il campo, e se è nato.
 *  `etichettaCampo` dà l'etichetta di un campo dell'elemento, dal modello. */
export const descriviCambio = (
  c: CambioDelNodo,
  etichettaCampo: (campo: string) => string | undefined,
): { di: string; campo: string; nato: boolean } => {
  const indicatore = c.codice || c.nome ? [c.codice, c.nome].filter(Boolean).join(' · ') : t('Indicatore');
  const di = c.parte === 'nodo' ? t('Nodo')
    : c.parte === 'elemento' ? t('Elemento')
    : c.parte === 'peso' ? t('Peso')
    : c.periodo ? `${indicatore} (${t('periodo {periodo}', { periodo: String(c.periodo) })})` : indicatore;
  if (c.campo === 'nato') return { di, campo: '', nato: true };
  const nome = c.parte === 'elemento' && c.campo !== '_stato' ? etichettaCampo(c.campo) : undefined;
  return { di, campo: nome ?? (CAMPI[c.campo] ? traduci(CAMPI[c.campo]!) : c.campo), nato: false };
};

/** Un valore prima o dopo nella storia di un nodo: lo stato di un valore col suo nome, il resto come nel confronto. */
export const valoreDelCambio = (c: CambioDelNodo, v: unknown): string =>
  c.parte === 'valore' && c.campo === 'stato' && typeof v === 'string' && v in STATI ? traduci(STATI[v as keyof typeof STATI].etichetta) : leggibile(v);
