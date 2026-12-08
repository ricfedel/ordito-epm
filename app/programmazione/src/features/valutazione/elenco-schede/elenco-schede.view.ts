// elenco-schede.view.ts
import { html, bind, nothing, t, traduci } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import { punteggio, STATI_SCHEDA } from '../valutazione.model';
import type { Ctx, Actions } from './elenco-schede';

export default ({ s }: Ctx, a: Actions) => {
  const f = s.form.fields;
  const schede = s.schede.data.get() ?? [];
  const errore = s.lettura.error.get() ?? s.schede.error.get();
  const persona = (id: string, campo: typeof f.persona, etichetta: string) => html`<div class="campo"><label for=${id}>${etichetta}</label>
    <select id=${id} ${bind(campo)}>
      <option value="">${t('Scegli…')}</option>
      ${s.persone.get().map((p) => html`<option value=${p.id}>${p.nome}</option>`)}
    </select><small class="errore-campo">${campo.error.get() ?? ''}</small></div>`;
  return html`
    <div class="pagina">
      <div class="intestazione"><h1>${t('Valutazione individuale')}</h1>
        ${s.esercizi.get().length ? html`<div class="campo esercizio"><label for="schede-esercizio">${t('Esercizio')}</label>
          <select id="schede-esercizio" @change=${(e: Event) => a.scegliEsercizio((e.target as HTMLSelectElement).value)}>
            ${s.esercizi.get().map((e) => html`<option value=${e.id} ?selected=${e.id === s.esercizio.get()}>${e.anno}</option>`)}
          </select></div>` : nothing}
      </div>
      ${errore ? html`<p class="avviso errore" role="alert">${messaggio(errore)}</p>` : nothing}
      ${s.schede.pending.get() && !s.schede.data.get() ? html`<p class="nota">${t('Carico…')}</p>` : nothing}
      ${schede.length ? html`
        <table class="tabella">
          <thead><tr><th scope="col">${t('Persona')}</th><th scope="col">${t('Valutatore')}</th><th scope="col">${t('Scheda')}</th>
            <th scope="col">${t('Stato')}</th><th scope="col">${t('Punteggio')}</th><th scope="col">${t('Apri')}</th></tr></thead>
          <tbody>${schede.map((x) => html`<tr>
            <td data-etichetta=${t('Persona')}>${x.persona.nome}</td>
            <td data-etichetta=${t('Valutatore')}>${x.valutatore.nome}</td>
            <td data-etichetta=${t('Scheda')}>${x.etichetta}</td>
            <td data-etichetta=${t('Stato')}><span class=${STATI_SCHEDA[x.stato].classe}>${traduci(STATI_SCHEDA[x.stato].etichetta)}</span></td>
            <td data-etichetta=${t('Punteggio')}>${punteggio(x.punteggio)}</td>
            <td><a class="pulsante" href=${`/valutazione/${x.id}`}>${t('Apri')}</a></td>
          </tr>`)}</tbody>
        </table>` : s.schede.data.get() ? html`<p class="vuoto">${t('Nessuna scheda in questo esercizio.')}</p>` : nothing}
      ${s.puoCreare.get() ? html`
        <form class="carta nuova" @submit=${(e: SubmitEvent) => { e.preventDefault(); void a.crea(); }}>
          <h2>${t('Nuova scheda')}</h2>
          <div class="campo"><label for="scheda-modello">${t('Modello')}</label>
            <select id="scheda-modello" ${bind(f.modello)}>
              <option value="">${t('Scegli…')}</option>
              ${s.modelli.get().map((m) => html`<option value=${m.nome}>${m.etichetta}</option>`)}
            </select><small class="errore-campo">${f.modello.error.get() ?? ''}</small></div>
          ${persona('scheda-persona', f.persona, t('Persona'))}
          ${persona('scheda-valutatore', f.valutatore, t('Valutatore'))}
          ${s.form.error.get() ? html`<p class="avviso errore" role="alert">${messaggio(s.form.error.get())}</p>` : nothing}
          <div><button class="pulsante primario" ?disabled=${s.form.submitting.get() || !s.esercizio.get()}>${t('Crea')}</button></div>
        </form>` : nothing}
    </div>`;
};
