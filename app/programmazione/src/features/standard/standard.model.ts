// standard.model.ts — le funzioni pure del prospetto degli standard: i nomi delle coperture, le fonti ammesse per tipo
// di requisito, le righe per sezione, la risposta da mandare. Senza stato.

import { frase, t } from 'nucleo';
import type { Copertura, FonteDellaRisposta, MisuraDelleEmissioni, NuovaRisposta, RigaDelProspetto, TipoDiRequisito } from '@gen/api';

export const COPERTURE: Record<Copertura, { etichetta: string; classe: string }> = {
  coperto: { etichetta: frase('Coperto'), classe: 'stato ok' },
  omesso: { etichetta: frase('Omesso'), classe: 'stato' },
  senza_valore: { etichetta: frase('Senza valore'), classe: 'stato aspetta' },
  mancante: { etichetta: frase('Mancante'), classe: 'stato male' },
  non_richiesto: { etichetta: frase('Non richiesto'), classe: 'stato' },
};

export const FONTI: Record<FonteDellaRisposta, string> = {
  indicatore: frase('Un indicatore del piano'),
  emissioni: frase('L\'inventario delle emissioni'),
  testo: frase('Un testo'),
  omesso: frase('Omesso, col motivo'),
};

export const MISURE: Record<MisuraDelleEmissioni, string> = {
  totale: frase('Totale'),
  scope1: frase('Scope 1'),
  scope2: frase('Scope 2'),
  scope3: frase('Scope 3'),
};

/** Le fonti con cui si risponde a un requisito del tipo dato. */
export const fontiPer = (tipo: TipoDiRequisito): FonteDellaRisposta[] =>
  tipo === 'quantitativo' ? ['indicatore', 'emissioni', 'omesso'] : ['testo', 'omesso'];

/** Le righe raggruppate per sezione, nell'ordine in cui le sezioni compaiono. */
export const perSezione = (righe: readonly RigaDelProspetto[]): { sezione: string; righe: RigaDelProspetto[] }[] => {
  const gruppi: { sezione: string; righe: RigaDelProspetto[] }[] = [];
  for (const r of righe) {
    const s = r.sezione ?? '';
    const g = gruppi.find((x) => x.sezione === s);
    if (g) g.righe.push(r);
    else gruppi.push({ sezione: s, righe: [r] });
  }
  return gruppi;
};

/** Una risposta in scrittura. */
export interface RispostaInBozza {
  fonte: FonteDellaRisposta;
  indicatore: string;
  misura: MisuraDelleEmissioni;
  testo: string;
}

/** La bozza per una riga: dalla risposta che c'è, o la prima fonte ammessa. */
export const bozzaPer = (r: RigaDelProspetto): RispostaInBozza => ({
  fonte: r.risposta?.fonte ?? fontiPer(r.tipo)[0]!,
  indicatore: r.risposta?.indicatore?.id ?? '',
  misura: r.risposta?.misura ?? 'totale',
  testo: r.risposta?.testo ?? '',
});

/** La risposta da mandare, o il primo errore. */
export const rispostaDaSalvare = (
  b: RispostaInBozza,
  dove: { esercizio: string; standard: string; requisito: string },
): { corpo: NuovaRisposta } | { errore: string } => {
  const base = { ...dove, fonte: b.fonte };
  switch (b.fonte) {
    case 'indicatore':
      return b.indicatore ? { corpo: { ...base, indicatore: b.indicatore } } : { errore: t('Scegli l\'indicatore') };
    case 'emissioni':
      return { corpo: { ...base, misura: b.misura } };
    case 'testo':
      return b.testo.trim() ? { corpo: { ...base, testo: b.testo.trim() } } : { errore: t('Manca il testo') };
    case 'omesso':
      return b.testo.trim() ? { corpo: { ...base, testo: b.testo.trim() } } : { errore: t('Per omettere un requisito serve il motivo') };
  }
};
