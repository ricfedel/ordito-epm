// routes.ts — il registro dei rischi (R8): i rischi di un esercizio con la mappa, e un rischio.
import { routes } from 'nucleo';

export default routes([
  { path: '', component: () => import('./registro-rischi/registro-rischi') },
  { path: ':rischio', component: () => import('./scheda-rischio/scheda-rischio') },
]);
