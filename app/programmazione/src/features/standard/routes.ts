// routes.ts — gli standard di rendicontazione (R10): il prospetto di copertura di uno standard in un esercizio.
import { routes } from 'nucleo';

export default routes([{ path: '', component: () => import('./prospetto-standard/prospetto-standard') }]);
