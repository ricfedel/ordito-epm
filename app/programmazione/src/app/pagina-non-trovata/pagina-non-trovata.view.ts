// pagina-non-trovata.view.ts
import { html } from 'nucleo';
import type { Ctx, Actions } from './pagina-non-trovata';

export default (_c: Ctx, _a: Actions) => html`
  <section class="pagina">
    <h1>Pagina non trovata</h1>
    <p>L'indirizzo non corrisponde a nessuna sezione di EPM. <a href="/contenuti">Torna alla programmazione</a>.</p>
  </section>
`;
