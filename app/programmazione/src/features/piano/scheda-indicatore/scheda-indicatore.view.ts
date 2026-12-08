// scheda-indicatore.view.ts
import { html, bind, nothing, t } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import { ANDAMENTI, PERIODICITA } from '../piano.model';
import type { Ctx, Actions } from './scheda-indicatore';

export default ({ s, p }: Ctx, a: Actions) => {
  const f = s.form.fields;
  const nuovo = !p.indicatore.get();
  const errore = (campo: { error: { get: () => string | null } }) => html`<small class="errore-campo">${campo.error.get() ?? ''}</small>`;
  return html`<finestra-modale .aperta=${p.aperta.get()} titolo=${nuovo ? t('Nuovo indicatore') : `Indicatore ${p.indicatore.get()?.codice ?? ''}`}
    @chiusa=${() => a.chiudi()}
    .contenuto=${html`
      <form class="scheda-indicatore" @submit=${(e: SubmitEvent) => { e.preventDefault(); e.stopPropagation(); void a.salva(); }}>
        ${nuovo ? html`<div class="campo"><label for="ind-codice">${t('Codice')}</label>
          <input id="ind-codice" name="codice" ${bind(f.codice)} /><p class="nota">${t('Vuoto: lo dà il server (I1, I2…). Poi non cambia.')}</p>${errore(f.codice)}</div>` : nothing}
        <div class="campo"><label for="ind-nome">${t('Nome')}</label><input id="ind-nome" name="nome" ${bind(f.nome)} />${errore(f.nome)}</div>
        <div class="campo"><label for="ind-unita">${t('Unità')}</label><input id="ind-unita" name="unita" ${bind(f.unita)} /></div>
        <div class="campo"><label for="ind-andamento">${t('Andamento')}</label>
          <select id="ind-andamento" name="andamento" ${bind(f.andamento)}>${ANDAMENTI.map((x) => html`<option value=${x.valore}>${x.etichetta}</option>`)}</select></div>
        <div class="campo"><label for="ind-periodicita">${t('Periodicità')}</label>
          <select id="ind-periodicita" name="periodicita" ${bind(f.periodicita)}>${PERIODICITA.map((x) => html`<option value=${x.valore}>${x.etichetta}</option>`)}</select></div>
        <div class="campo"><label for="ind-decimali">${t('Decimali')}</label><input id="ind-decimali" name="decimali" type="number" min="0" max="6" ${bind(f.decimali)} />${errore(f.decimali)}</div>
        <div class="campo"><label for="ind-base">${t('Base')}</label><input id="ind-base" name="base" type="number" step="any" ${bind(f.base)} /></div>
        <div class="campo"><label for="ind-tolleranza">${t('Tolleranza')}</label><input id="ind-tolleranza" name="tolleranza" type="number" min="0" step="any" ${bind(f.tolleranza)} />
          <p class="nota">${t('Quanto si può stare dal target senza esserne fuori.')}</p>${errore(f.tolleranza)}</div>
        ${s.form.error.get() ? html`<p class="avviso errore" role="alert">${messaggio(s.form.error.get())}</p>` : nothing}
      </form>`}
    .azioni=${html`
      <button class="pulsante" @click=${() => a.chiudi()}>${t('Annulla')}</button>
      <button class="pulsante primario salva" ?disabled=${s.form.submitting.get()} @click=${() => a.salva()}>${t('Salva')}</button>`}
  ></finestra-modale>`;
};
