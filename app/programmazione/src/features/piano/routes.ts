// routes.ts — le pagine del piano: la scelta dell'albero, la programmazione, la consuntivazione.
import { routes } from 'nucleo';

export default routes([
  { path: '', component: () => import('./scelta-piano/scelta-piano') },
  { path: ':albero', component: () => import('./programmazione-piano/programmazione-piano') },
  { path: ':albero/consuntivi', component: () => import('./consuntivazione-piano/consuntivazione-piano') },
]);
