// pagina-non-trovata.view.ts
import { html, t } from 'nucleo';
import type { Ctx, Actions } from './pagina-non-trovata';

export default (_c: Ctx, _a: Actions) => html`
  <section class="pagina">
    <h1>${t('Pagina non trovata')}</h1>
    <p>${t('L\'indirizzo non corrisponde a nessuna sezione di EPM.')} <a href="/contenuti">${t('Torna alla programmazione')}</a>.</p>
  </section>
`;
