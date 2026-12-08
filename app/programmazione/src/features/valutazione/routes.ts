// routes.ts — la valutazione individuale (R7): le schede di un esercizio e una scheda.
import { routes } from 'nucleo';

export default routes([
  { path: '', component: () => import('./elenco-schede/elenco-schede') },
  { path: ':scheda', component: () => import('./scheda-valutazione/scheda-valutazione') },
]);
