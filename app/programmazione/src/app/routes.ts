// routes.ts — le pagine comuni (accesso, file, amministrazione), quelle del piano e quelle del motore dei dati
// (contenuti, modello).
import { routes } from 'nucleo';
import { autenticato } from 'ordito-base-ui/app/guardie';
import { rotteComuni } from 'ordito-base-ui/rotte';
import { rotteDati } from 'ordito-dati-ui/rotte';

export default routes([
  ...rotteComuni,
  { path: '/piano', module: () => import('../features/piano/routes'), guard: autenticato },
  ...rotteDati,
  { path: '/', redirect: '/contenuti' },
  { path: '*', component: () => import('./pagina-non-trovata/pagina-non-trovata') },
]);
