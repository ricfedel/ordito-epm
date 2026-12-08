// emissioni.model.ts — le funzioni pure dell'inventario delle emissioni: i nomi dei mesi, le tonnellate da leggere, le
// quote degli scope per le barre, il dato nuovo da mandare. Senza stato.

import { frase, t, traduci } from 'nucleo';
import type { IndicatoreDelPiano, NuovoDato, TotalePerScope } from '@gen/api';
import { daTesto } from '../piano';

export const MESI = [
  frase('Gennaio'), frase('Febbraio'), frase('Marzo'), frase('Aprile'), frase('Maggio'), frase('Giugno'),
  frase('Luglio'), frase('Agosto'), frase('Settembre'), frase('Ottobre'), frase('Novembre'), frase('Dicembre'),
];

/** Il nome di un mese, o l'anno intero. */
export const nomeDelMese = (m: number | null | undefined): string => (m ? traduci(MESI[m - 1]!) : t('Anno intero'));

/** Tonnellate da leggere: fino a tre decimali, all'italiana. */
export const tonnellate = (x: number | null | undefined): string =>
  x === null || x === undefined ? '—' : x.toLocaleString('it-IT', { maximumFractionDigits: 3 });

/** Una quantità da leggere. */
export const quantita = (x: number): string => x.toLocaleString('it-IT', { maximumFractionDigits: 3 });

/** La quota di ogni scope sul totale, in percentuale intera (per le barre). */
export const quote = (perScope: readonly TotalePerScope[]): { scope: number; t: number; quota: number }[] => {
  const totale = perScope.reduce((s, x) => s + x.tCo2e, 0);
  return perScope.map((x) => ({ scope: x.scope, t: x.tCo2e, quota: totale > 0 ? Math.round((x.tCo2e / totale) * 100) : 0 }));
};

/** Un dato in scrittura, come lo si compila. */
export interface DatoInBozza {
  fonte: string;
  quantita: string;
  mese: string;
  struttura: string;
  nota: string;
}

export const datoVuoto = (): DatoInBozza => ({ fonte: '', quantita: '', mese: '', struttura: '', nota: '' });

/** Il dato da mandare, o il primo errore. */
export const datoDaSalvare = (d: DatoInBozza): { corpo: NuovoDato } | { errore: string } => {
  if (!d.fonte) return { errore: t('Scegli la fonte') };
  const q = daTesto(d.quantita);
  if (q === null || q < 0) return { errore: t('La quantità è un numero non negativo') };
  return { corpo: { fonte: d.fonte, quantita: q, mese: d.mese ? Number(d.mese) : null, struttura: d.struttura || null, nota: d.nota.trim() || null } };
};

/** Gli indicatori a cui riportare un totale: annuali e aperti. */
export const indicatoriAnnuali = (ii: readonly IndicatoreDelPiano[]): IndicatoreDelPiano[] => ii.filter((i) => i.periodicita === 'annuale' && !i.chiuso);
