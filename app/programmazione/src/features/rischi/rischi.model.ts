// rischi.model.ts — le funzioni pure del registro dei rischi: il tono di un livello (dal più basso al più alto), le
// righe della mappa, i nomi degli stati delle misure, le scelte delle scale. Senza stato.

import { frase } from 'nucleo';
import type { CellaDellaMappa, MatriceDeiRischi, StatoDellaMisura } from '@gen/api';

/** La classe del tono di un livello, da `tono-0` (verde) a `tono-3` (rosso): il primo livello verde, l'ultimo rosso,
 *  quelli in mezzo in ordine. Vuota per un livello che la matrice non ha. */
export const tonoDelLivello = (m: MatriceDeiRischi | undefined, livello: string): string => {
  const n = m?.soglie.length ?? 0;
  const i = m?.soglie.findIndex((s) => s.nome === livello) ?? -1;
  if (i < 0 || n === 0) return '';
  if (i === n - 1) return 'tono-3';
  return `tono-${Math.min(Math.round((i / Math.max(n - 1, 1)) * 3), 2)}`;
};

/** L'etichetta di un livello. */
export const etichettaDelLivello = (m: MatriceDeiRischi | undefined, livello: string): string =>
  m?.soglie.find((s) => s.nome === livello)?.etichetta ?? livello;

/** Le righe della mappa: la probabilità dall'alto (la più alta in cima), l'impatto da sinistra. */
export const righeDellaMappa = (celle: readonly CellaDellaMappa[]): CellaDellaMappa[][] => {
  const probabilita = [...new Set(celle.map((c) => c.probabilita))].sort((a, b) => b - a);
  return probabilita.map((p) => celle.filter((c) => c.probabilita === p).sort((a, b) => a.impatto - b.impatto));
};

export const STATI_MISURA: Record<StatoDellaMisura, { etichetta: string; classe: string }> = {
  da_fare: { etichetta: frase('Da fare'), classe: 'stato aspetta' },
  in_corso: { etichetta: frase('In corso'), classe: 'stato colorato' },
  fatta: { etichetta: frase('Fatta'), classe: 'stato ok' },
  annullata: { etichetta: frase('Annullata'), classe: 'stato' },
};

/** Le scelte di una scala: il valore (da 1) e l'etichetta. */
export const scelteDellaScala = (scala: readonly { etichetta: string }[]): { valore: number; etichetta: string }[] =>
  scala.map((l, i) => ({ valore: i + 1, etichetta: `${i + 1} · ${l.etichetta}` }));
