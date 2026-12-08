// prodotto.ts — EPM come lo vedono le librerie: la descrizione comune ai prodotti del motore dei dati, col nome
// «EPM», più la sezione «Piano» in cima al menù (i piani, da cui la programmazione e la consuntivazione; la valutazione
// individuale, il registro dei rischi, l'inventario delle emissioni, gli standard, l'assistente) e le risorse dei
// permessi che non sono collezioni: gli alberi, il piano, la valutazione, i rischi, le emissioni, gli standard,
// l'assistente. Niente
// anteprima.

import { frase } from 'nucleo';
import { descrizioneDelMotore } from 'ordito-dati-ui/condivisi/descrizione';
// I testi dell'app nelle altre lingue (R-134c).
import '../testi';

const motore = descrizioneDelMotore('EPM', { titolo: 'Programmazione', anteprima: null, eliminati: true });

export const descrizione = {
  ...motore,
  sezioni: () => [{ nome: 'piano', etichetta: frase('Piano'), icona: 'flag', voci: [{ etichetta: frase('Piani'), icona: 'task_alt', href: '/piano' },
    { etichetta: frase('Valutazione individuale'), icona: 'star', href: '/valutazione' },
    { etichetta: frase('Registro dei rischi'), icona: 'avviso', href: '/rischi' },
    { etichetta: frase('Inventario delle emissioni'), icona: 'public', href: '/emissioni' },
    { etichetta: frase('Standard di rendicontazione'), icona: 'documento', href: '/standard' },
    { etichetta: frase('Assistente'), icona: 'forum', href: '/assistente' }] }, ...motore.sezioni()],
  risorse: () => [...motore.risorse(), { nome: '_alberi', etichetta: frase('Alberi') }, { nome: '_piano', etichetta: frase('Piano') },
    { nome: '_valutazione', etichetta: frase('Valutazione individuale') },
    { nome: '_rischi', etichetta: frase('Rischi') },
    { nome: '_emissioni', etichetta: frase('Emissioni') },
    { nome: '_standard', etichetta: frase('Standard di rendicontazione') },
    { nome: '_assistente', etichetta: frase('Assistente') }],
};
