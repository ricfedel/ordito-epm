// routes.ts — l'assistente (R11): le domande sull'esercizio e, per gli amministratori, il registro delle richieste.
import { routes } from 'nucleo';

export default routes([{ path: '', component: () => import('./pagina-assistente/pagina-assistente') }]);
