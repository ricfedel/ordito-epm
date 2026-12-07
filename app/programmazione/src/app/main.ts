// main.ts — la programmazione di EPM sull'interfaccia comune di Ordito.
import { avvia } from 'ordito-base-ui/avvio';
import { descrizione } from './prodotto';
import routes from './routes';

void avvia(descrizione, routes);
