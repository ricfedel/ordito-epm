// routes.ts — le pagine del piano: la scelta dell'albero, la programmazione, la consuntivazione, le variazioni, la
// storia (del piano e di un nodo) e la relazione.
import { routes } from 'nucleo';

export default routes([
  { path: '', component: () => import('./scelta-piano/scelta-piano') },
  { path: ':albero', component: () => import('./programmazione-piano/programmazione-piano') },
  { path: ':albero/consuntivi', component: () => import('./consuntivazione-piano/consuntivazione-piano') },
  { path: ':albero/variazioni', component: () => import('./variazioni-piano/variazioni-piano') },
  { path: ':albero/storia', component: () => import('./storia-piano/storia-piano') },
  { path: ':albero/nodi/:nodo/storia', component: () => import('./storia-nodo/storia-nodo') },
  { path: ':albero/relazione', component: () => import('./relazione-piano/relazione-piano') },
]);
