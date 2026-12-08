// routes.ts — l'inventario delle emissioni (R9), per esercizio.
import { routes } from 'nucleo';

export default routes([{ path: '', component: () => import('./inventario-emissioni/inventario-emissioni') }]);
