// pagina-assistente.view.ts
import { html, nothing, t } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import type { Ctx, Actions } from './pagina-assistente';

const valore = (e: Event) => (e.target as HTMLInputElement).value;
const quando = (s: string) => new Date(s).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });

export default ({ s }: Ctx, a: Actions) => {
  const r = s.risposta.data.get();
  return html`
    <div class="pagina">
      <div class="intestazione"><h1>${t('Assistente')}</h1></div>
      ${!s.acceso.get() && s.esercizi.data.get() ? html`<p class="avviso" role="status">${t('L\'assistente è spento: l\'amministratore del server non ha configurato un modello.')}</p>` : nothing}
      ${s.acceso.get() && !s.puoi.get() ? html`<p class="avviso" role="status">${t('Il tuo ruolo non usa l\'assistente.')}</p>` : nothing}
      ${s.puoi.get() ? html`<section class="carta domanda">
        <div class="due">
          <div class="campo"><label for="assistente-esercizio">${t('Esercizio')}</label>
            <select id="assistente-esercizio" @change=${(e: Event) => a.scegli(valore(e))}>
              ${(s.esercizi.data.get() ?? []).map((e) => html`<option value=${e.id} ?selected=${e.id === s.esercizio.get()}>${e.anno}</option>`)}
            </select></div>
        </div>
        <div class="campo"><label for="assistente-domanda">${t('La tua domanda')}</label>
          <textarea id="assistente-domanda" rows="3" maxlength="4000" placeholder=${t('Per esempio: quali obiettivi sono sotto il target?')}
            .value=${s.domanda.get()} @input=${(e: Event) => a.scrivi(valore(e))}></textarea></div>
        <p class="nota">${t('L\'assistente risponde coi dati che tu puoi leggere, e li manda al modello configurato. Verifica sempre la risposta.')}</p>
        <div class="comandi"><button class="pulsante primario" ?disabled=${s.risposta.pending.get() || !s.domanda.get().trim()} @click=${() => a.chiedi()}>
          ${s.risposta.pending.get() ? t('Chiedo…') : t('Chiedi')}</button></div>
      </section>` : nothing}
      ${s.risposta.error.get() ? html`<p class="avviso errore" role="alert">${messaggio(s.risposta.error.get())}</p>` : nothing}
      ${r ? html`<section class="carta risposta" aria-live="polite">
        <h2>${t('Risposta')}</h2>
        <div class="testo">${r.testo}</div>
        <p class="nota">${t('Proposta del modello {modello}: da verificare.', { modello: r.modello })}${r.troncato ? html` <strong>${t('I dati erano troppi: il modello ne ha visti solo una parte.')}</strong>` : nothing}</p>
      </section>` : nothing}
      ${s.amministratore.get() && s.registro.data.get() ? html`<section class="carta">
        <h2>${t('Le ultime richieste')}</h2>
        ${s.registro.data.get()!.length ? html`<table class="tabella"><thead><tr><th scope="col">${t('Quando')}</th><th scope="col">${t('Chi')}</th>
          <th scope="col">${t('Compito')}</th><th scope="col">${t('Modello')}</th><th scope="col">${t('Caratteri')}</th><th scope="col">${t('Esito')}</th></tr></thead>
          <tbody>${s.registro.data.get()!.map((x) => html`<tr>
            <td data-etichetta=${t('Quando')}>${quando(x.quando)}</td><td data-etichetta=${t('Chi')}>${x.utente ?? '—'}</td>
            <td data-etichetta=${t('Compito')}>${x.compito}</td><td data-etichetta=${t('Modello')}>${x.modello}</td>
            <td data-etichetta=${t('Caratteri')}>${x.caratteri.toLocaleString('it-IT')}</td>
            <td data-etichetta=${t('Esito')}>${x.esito === 'ok' ? html`<span class="stato ok">${t('Riuscita')}</span>` : html`<span class="stato male" title=${x.errore ?? ''}>${t('Errore')}</span>`}
              <span class="nota">${(x.durataMs / 1000).toLocaleString('it-IT', { maximumFractionDigits: 1 })} s</span></td>
          </tr>`)}</tbody></table>` : html`<p class="vuoto">${t('Nessuna richiesta.')}</p>`}
      </section>` : nothing}
    </div>`;
};
