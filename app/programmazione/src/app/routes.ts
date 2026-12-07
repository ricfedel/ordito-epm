// routes.ts — le pagine comuni (accesso, file, amministrazione) e quelle del motore dei dati (contenuti, modello).
import { routes } from 'nucleo';
import { rotteComuni } from 'ordito-base-ui/rotte';
import { rotteDati } from 'ordito-dati-ui/rotte';

export default routes([
  ...rotteComuni,
  ...rotteDati,
  { path: '/', redirect: '/contenuti' },
  { path: '*', component: () => import('./pagina-non-trovata/pagina-non-trovata') },
]);
