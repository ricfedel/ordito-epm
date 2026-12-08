// nuovo-nodo.view.ts
import { html, bind, nothing, t } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import modello from 'ordito-dati-ui/stores/modello';
import type { Ctx, Actions } from './nuovo-nodo';

export default ({ s, p }: Ctx, a: Actions) => {
  const etichetta = (c: string) => modello.s.collezioni.get().get(c)?.etichetta ?? c;
  const padre = p.padre.get();
  return html`<finestra-modale .aperta=${p.aperta.get()} titolo=${padre ? `Sotto ${padre.posizione} ${padre.titolo ?? ''}` : t('Nodo in radice')}
    @chiusa=${() => a.chiudi()}
    .contenuto=${html`
      <form class="nuovo-nodo" @submit=${(e: SubmitEvent) => { e.preventDefault(); e.stopPropagation(); void a.salva(); }}>
        <div class="campo"><label for="nuovo-nodo-collezione">${t('Che cosa')}</label>
          <select id="nuovo-nodo-collezione" ${bind(s.collezione)}>
            ${p.scala.get().map((t) => html`<option value=${t.collezione}>${etichetta(t.collezione)}</option>`)}
          </select></div>
        <div class="campo"><label for="nuovo-nodo-titolo">${t('Titolo')}</label>
          <input id="nuovo-nodo-titolo" name="titolo" required ${bind(s.titolo)} /></div>
        ${s.salvataggio.error.get() ? html`<p class="avviso errore" role="alert">${messaggio(s.salvataggio.error.get())}</p>` : nothing}
      </form>`}
    .azioni=${html`
      <button class="pulsante" @click=${() => a.chiudi()}>${t('Annulla')}</button>
      <button class="pulsante primario salva" ?disabled=${s.salvataggio.pending.get() || !s.titolo.get().trim()} @click=${() => a.salva()}>${t('Aggiungi')}</button>`}
  ></finestra-modale>`;
};
