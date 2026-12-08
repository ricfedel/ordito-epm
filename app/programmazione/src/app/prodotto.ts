// prodotto.ts — EPM come lo vedono le librerie: la descrizione comune ai prodotti del motore dei dati, col nome
// «EPM», più la sezione «Piano» in cima al menù (i piani, da cui la programmazione e la consuntivazione) e le risorse
// dei permessi che non sono collezioni: gli alberi e il piano. Niente anteprima.

import { descrizioneDelMotore } from 'ordito-dati-ui/condivisi/descrizione';

const motore = descrizioneDelMotore('EPM', { titolo: 'Programmazione', anteprima: null, eliminati: true });

export const descrizione = {
  ...motore,
  sezioni: () => [{ nome: 'piano', etichetta: 'Piano', icona: 'flag', voci: [{ etichetta: 'Piani', icona: 'task_alt', href: '/piano' }] }, ...motore.sezioni()],
  risorse: () => [...motore.risorse(), { nome: '_alberi', etichetta: 'Alberi' }, { nome: '_piano', etichetta: 'Piano' }],
};
