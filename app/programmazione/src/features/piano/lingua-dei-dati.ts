// lingua-dei-dati.ts — la lingua in cui le pagine del piano leggono gli alberi (R6): quella dell'interfaccia, se il
// modello la ha fra le sue oltre la principale; così i titoli dei nodi e le etichette dei tipi d'albero seguono
// l'interfaccia, come le etichette del modello in `ordito-dati-ui`.

import { linguaInterfaccia } from 'nucleo';
import modello from 'ordito-dati-ui/stores/modello';

/** I parametri di una lettura degli alberi, con `lingua` se serve. */
export const conLinguaDeiDati = async <T extends object>(p: T): Promise<T & { lingua?: string }> => {
  await modello.a.pronto();
  const lingue = modello.s.lettura.data.get()?.lingue ?? [];
  const l = linguaInterfaccia.get();
  return l !== lingue[0] && lingue.includes(l) ? { ...p, lingua: l } : p;
};
