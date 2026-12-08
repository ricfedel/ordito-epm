// storia-nodo.view.ts
import { html, nothing, t } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import type { CambioDelNodo, RevisioneDelNodo } from '@gen/api';
import { descriviCambio, leggibile, valoreDelCambio } from '../variazioni.model';
import type { Ctx, Actions } from './storia-nodo';

const quando = (r: RevisioneDelNodo) => new Date(r.quando).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });

const cambio = (c: CambioDelNodo, etichettaCampo: (campo: string) => string | undefined) => {
  const d = descriviCambio(c, etichettaCampo);
  return d.nato
    // Un indicatore nato si dice già col suo nome.
    ? html`<li><span class="stato ok">${t('Nato')}</span> <strong>${d.di}</strong>${c.dopo && c.parte !== 'indicatore' ? html`: ${leggibile(c.dopo)}` : nothing}</li>`
    : html`<li><strong>${d.di}</strong> · ${d.campo}: <del>${valoreDelCambio(c, c.prima)}</del> → <ins>${valoreDelCambio(c, c.dopo)}</ins></li>`;
};

export default ({ s, p }: Ctx, _a: Actions) => {
  const storia = s.storia.get();
  const nodo = s.lettura.data.get()?.nodo;
  const errore = s.lettura.error.get();
  return html`
    <div class="pagina">
      <div class="intestazione">
        <h1>${t('Storia del nodo')}</h1>
        <div class="comandi"><a class="pulsante" href=${`/piano/${p.albero.get()}`}>${t('Programmazione')}</a>
          <a class="pulsante" href=${`/piano/${p.albero.get()}/storia`}>${t('Storia del piano')}</a></div>
      </div>
      ${storia ? html`<p class="nota">${nodo ? html`<span class="posizione">${nodo.posizione}</span> ${nodo.titolo ?? nodo.codice} · ` : nothing}${t('codice')} ${storia.codice}</p>` : nothing}
      ${errore ? html`<p class="avviso errore" role="alert">${messaggio(errore)}</p>` : nothing}
      ${s.lettura.pending.get() && !storia ? html`<p class="nota">${t('Carico…')}</p>` : nothing}
      ${storia && !storia.revisioni.length ? html`<p class="vuoto">${t('Il nodo non è ancora cambiato.')}</p>` : nothing}
      ${storia?.revisioni.map((r) => html`
        <section class="carta revisione">
          <h2>${r.revisione} · ${r.nome ?? r.motivo}</h2>
          <p class="nota">${quando(r)} · ${r.autore}${r.atto ? html` · ${r.atto}` : nothing}${r.nota ? html` · ${r.nota}` : nothing}</p>
          <ul class="cambi">${r.cambi.map((c) => cambio(c, s.etichettaCampo.get()))}</ul>
        </section>`)}
    </div>`;
};
