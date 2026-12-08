// piano.model.ts — le funzioni pure delle pagine del piano: i nomi degli stati, i numeri, le righe della
// consuntivazione. Senza stato.

import { frase } from 'nucleo';
import type { IndicatoreDelPiano as Indicatore, NodoAlbero, StatoDelValore, TipoAlbero, TipoDiNodo, ValoreDelPeriodo } from '@gen/api';

export const STATI: Record<StatoDelValore, { etichetta: string; classe: string }> = {
  in_lavorazione: { etichetta: frase('In lavorazione'), classe: 'stato aspetta' },
  proposto: { etichetta: frase('Proposto'), classe: 'stato colorato' },
  validato: { etichetta: frase('Validato'), classe: 'stato ok' },
  respinto: { etichetta: frase('Respinto'), classe: 'stato male' },
};

export const ANDAMENTI = [
  { valore: 'crescente', etichetta: 'Crescente: più alto è meglio' },
  { valore: 'decrescente', etichetta: 'Decrescente: più basso è meglio' },
  { valore: 'stabile', etichetta: 'Stabile: più vicino al target è meglio' },
] as const;

export const PERIODICITA = [
  { valore: 'annuale', etichetta: 'Annuale' },
  { valore: 'semestrale', etichetta: 'Semestrale' },
  { valore: 'trimestrale', etichetta: 'Trimestrale' },
  { valore: 'mensile', etichetta: 'Mensile' },
] as const;

/** Un numero coi decimali dell'indicatore, all'italiana; vuoto se manca. */
export const numero = (x: number | null | undefined, decimali = 0): string =>
  x === null || x === undefined ? '' : x.toLocaleString('it-IT', { minimumFractionDigits: decimali, maximumFractionDigits: decimali });

/** Il testo di un campo numerico: vuoto vuol dire nessun valore; la virgola vale come punto. */
export const daTesto = (s: string): number | null => {
  const t = s.trim().replace(',', '.');
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};

/** Le collezioni che possono stare sotto `padre` (o in radice): gradino uguale o più basso. Prima quelle del gradino
 *  subito sotto, che è il caso solito; quelle dello stesso gradino del padre per ultime. */
export const ammesseSotto = (tipo: TipoAlbero | undefined, padre: NodoAlbero | null): TipoDiNodo[] => {
  const scala = tipo?.scala ?? [];
  const gradino = padre ? (scala.find((t) => t.collezione === padre.collezione)?.gradino ?? 0) : 0;
  const peso = (t: TipoDiNodo) => (t.gradino === gradino ? Number.MAX_SAFE_INTEGER : t.gradino);
  return scala.filter((t) => t.gradino >= gradino).sort((a, b) => peso(a) - peso(b));
};

export const tipoDelNodo = (tipo: TipoAlbero | undefined, nodo: NodoAlbero): TipoDiNodo | undefined =>
  tipo?.scala.find((t) => t.collezione === nodo.collezione);

/** Una riga della consuntivazione: un periodo di un indicatore, col suo nodo. */
export interface RigaConsuntivo {
  readonly chiave: string;
  readonly indicatore: Indicatore;
  readonly valore: ValoreDelPeriodo;
  readonly nodo: NodoAlbero | undefined;
}

/** Le righe da consuntivare: gli indicatori aperti, un periodo per riga, nell'ordine dei nodi; con `stato`, solo quelle. */
export const righeConsuntivo = (indicatori: readonly Indicatore[], nodi: readonly NodoAlbero[], stato: string): RigaConsuntivo[] => {
  const perId = new Map(nodi.map((n) => [n.id, n]));
  return indicatori
    .filter((i) => !i.chiuso)
    .flatMap((i) => i.valori.map((v) => ({ chiave: `${i.id}:${v.periodo}`, indicatore: i, valore: v, nodo: perId.get(i.nodo) })))
    .filter((r) => !stato || r.valore.stato === stato);
};

/** Quante righe per stato, per il riepilogo in testa. */
export const conteggi = (righe: readonly RigaConsuntivo[]): Record<StatoDelValore, number> => {
  const c: Record<StatoDelValore, number> = { in_lavorazione: 0, proposto: 0, validato: 0, respinto: 0 };
  for (const r of righe) c[r.valore.stato] += 1;
  return c;
};
