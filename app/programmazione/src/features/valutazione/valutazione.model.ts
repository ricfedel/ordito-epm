// valutazione.model.ts — le funzioni pure della valutazione individuale: i nomi degli stati della scheda, i punteggi
// da leggere, i nodi che possono essere obiettivi, gli obiettivi e i punteggi da salvare. Senza stato.

import { frase, t } from 'nucleo';
import type { AlberoLetto, NodoAlbero, ObiettivoAssegnato, PunteggioDellaVoce, ScalaDeiPunteggi, StatoDellaScheda, TipoAlbero } from '@gen/api';
import { daTesto, tipoDelNodo } from '../piano';

export const STATI_SCHEDA: Record<StatoDellaScheda, { etichetta: string; classe: string }> = {
  bozza: { etichetta: frase('In bozza'), classe: 'stato aspetta' },
  assegnata: { etichetta: frase('Assegnata'), classe: 'stato colorato' },
  valutata: { etichetta: frase('Valutata'), classe: 'stato ok' },
  chiusa: { etichetta: frase('Chiusa'), classe: 'stato' },
};

/** Un punteggio da 0 a 100, con un decimale; un trattino se manca. */
export const punteggio = (x: number | null | undefined): string =>
  x === null || x === undefined ? '—' : x.toLocaleString('it-IT', { maximumFractionDigits: 1 });

/** I nodi che possono essere obiettivi: aperti, di una collezione che porta indicatori. */
export const candidati = (letti: readonly { letto: AlberoLetto; tipo: TipoAlbero | undefined }[]): NodoAlbero[] =>
  letti.flatMap(({ letto, tipo }) => letto.nodi.filter((n) => !n.chiusoIl && (tipoDelNodo(tipo, n)?.indicatori ?? false)));

/** Un obiettivo in modifica: il nodo e il peso come lo si scrive. */
export interface ObiettivoInBozza {
  nodo: string;
  etichetta: string;
  peso: string;
}

/** Gli obiettivi da mandare, o il primo errore. */
export const obiettiviDaSalvare = (bozza: readonly ObiettivoInBozza[]): { corpo: ObiettivoAssegnato[] } | { errore: string } => {
  const corpo: ObiettivoAssegnato[] = [];
  for (const o of bozza) {
    const peso = daTesto(o.peso);
    if (peso === null || peso <= 0) return { errore: t('Il peso di «{obiettivo}» è un numero più di zero', { obiettivo: o.etichetta }) };
    corpo.push({ nodo: o.nodo, peso });
  }
  return { corpo };
};

/** Un punteggio in modifica, per voce. */
export interface PunteggioInBozza {
  punteggio: string;
  nota: string;
}

/** I punteggi da mandare (un campo vuoto toglie il punteggio), o il primo errore. */
export const vociDaSalvare = (
  bozza: ReadonlyMap<string, PunteggioInBozza>,
  scala: ScalaDeiPunteggi,
  etichetta: (codice: string) => string,
): { corpo: PunteggioDellaVoce[] } | { errore: string } => {
  const corpo: PunteggioDellaVoce[] = [];
  for (const [codice, v] of bozza) {
    const p = daTesto(v.punteggio);
    if (v.punteggio.trim() && (p === null || p < scala.min || p > scala.max)) {
      return { errore: t('Il punteggio di «{voce}» va da {min} a {max}', { voce: etichetta(codice), min: String(scala.min), max: String(scala.max) }) };
    }
    corpo.push({ codice, punteggio: p, nota: v.nota.trim() || null });
  }
  return { corpo };
};
