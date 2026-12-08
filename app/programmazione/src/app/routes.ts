// routes.ts — le pagine comuni (accesso, file, amministrazione), quelle del piano, della valutazione, dei rischi,
// delle emissioni, degli standard e dell'assistente, e quelle del motore dei dati (contenuti, modello).
import { routes } from 'nucleo';
import { autenticato } from 'ordito-base-ui/app/guardie';
import { rotteComuni } from 'ordito-base-ui/rotte';
import { rotteDati } from 'ordito-dati-ui/rotte';

export default routes([
  ...rotteComuni,
  { path: '/piano', module: () => import('../features/piano/routes'), guard: autenticato },
  { path: '/valutazione', module: () => import('../features/valutazione/routes'), guard: autenticato },
  { path: '/rischi', module: () => import('../features/rischi/routes'), guard: autenticato },
  { path: '/emissioni', module: () => import('../features/emissioni/routes'), guard: autenticato },
  { path: '/standard', module: () => import('../features/standard/routes'), guard: autenticato },
  { path: '/assistente', module: () => import('../features/assistente/routes'), guard: autenticato },
  ...rotteDati,
  { path: '/', redirect: '/contenuti' },
  { path: '*', component: () => import('./pagina-non-trovata/pagina-non-trovata') },
]);
