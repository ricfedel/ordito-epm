// consuntivazione-piano.view.ts
import { html, bind, nothing, t, traduci } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import { numero, STATI, type RigaConsuntivo } from '../piano.model';
import type { Ctx, Actions } from './consuntivazione-piano';

const comandi = ({ s }: Ctx, a: Actions, r: RigaConsuntivo) => {
  const fermo = s.comando.pending.get();
  if (s.bozze.get()[r.chiave]) return html`<button class="pulsante primario" ?disabled=${fermo} @click=${() => a.salva(r)}>${t('Salva')}</button>`;
  if (!r.indicatore.validazione) return nothing;
  const st = r.valore.stato;
  return html`
    ${st === 'in_lavorazione' || st === 'respinto' ? html`<button class="pulsante" ?disabled=${fermo} @click=${() => a.transita(r, 'proponi')}>${t('Proponi')}</button>` : nothing}
    ${st === 'proposto' ? html`<button class="pulsante primario" ?disabled=${fermo} @click=${() => a.transita(r, 'valida')}>${t('Valida')}</button>
      <button class="pulsante pericolo" ?disabled=${fermo} @click=${() => a.apriRespingi(r)}>${t('Respingi')}</button>` : nothing}`;
};

export default (c: Ctx, a: Actions) => {
  const { s, p } = c;
  const errore = s.lettura.error.get() ?? s.comando.error.get() ?? s.proposta.error.get();
  const n = s.conteggi.get();
  const respingendo = s.respingendo.get();
  return html`
    <div class="pagina">
      <div class="intestazione"><h1>${t('Consuntivazione')}</h1>
        <div class="comandi"><a class="pulsante" href="/piano">${t('Tutti i piani')}</a><a class="pulsante" href=${`/piano/${p.albero.get()}`}>${t('Programmazione')}</a></div>
      </div>
      <p class="riepilogo">${Object.entries(STATI).map(([k, v]) => html`<span class=${v.classe}>${v.etichetta}: ${n[k as keyof typeof n]}</span>`)}</p>
      <div class="campo filtro"><label for="filtro-stato">${t('Stato')}</label>
        <select id="filtro-stato" @change=${(e: Event) => a.filtra((e.target as HTMLSelectElement).value)}>
          <option value="">${t('Tutti')}</option>${Object.entries(STATI).map(([k, v]) => html`<option value=${k} ?selected=${s.filtro.get() === k}>${v.etichetta}</option>`)}
        </select></div>
      ${errore ? html`<p class="avviso errore" role="alert">${messaggio(errore)}</p>` : nothing}
      ${s.lettura.pending.get() && !s.lettura.data.get() ? html`<p class="nota">${t('Carico…')}</p>` : nothing}
      ${s.righe.get().length ? html`<table class="tabella">
        <thead><tr><th scope="col">${t('Nodo e indicatore')}</th><th scope="col">${t('Periodo')}</th><th scope="col" class="cifra">${t('Target')}</th>
          <th scope="col">${t('Consuntivo e motivazione')}</th><th scope="col" class="cifra">${t('Scostamento')}</th><th scope="col">${t('Stato')}</th><th scope="col">${t('Comandi')}</th></tr></thead>
        <tbody>${s.righe.get().map((r) => {
          const b = s.bozze.get()[r.chiave];
          const d = r.indicatore.decimali;
          return html`<tr>
            <td data-etichetta=${t('Indicatore')}><span class="nota">${r.nodo?.posizione} ${r.nodo?.titolo ?? ''}</span><div>${r.indicatore.codice} · ${r.indicatore.nome}</div></td>
            <td data-etichetta=${t('Periodo')}>${r.valore.etichetta}</td>
            <td data-etichetta=${t('Target')} class="cifra">${numero(r.valore.target, d)} ${r.indicatore.unita}</td>
            <td data-etichetta=${t('Consuntivo')}><div class="scrivi">
              <input class="numero" inputmode="decimal" aria-label=${`Consuntivo ${r.indicatore.codice} ${r.valore.etichetta}`}
                .value=${b?.consuntivo ?? numero(r.valore.consuntivo, d)} @input=${(e: Event) => a.bozza(r.chiave, 'consuntivo', (e.target as HTMLInputElement).value)} />
              <textarea rows="1" placeholder=${r.valore.fuoriTarget ? t('Fuori target: perché') : t('Motivazione')} aria-label=${`Motivazione ${r.indicatore.codice} ${r.valore.etichetta}`}
                .value=${b?.motivazione ?? r.valore.motivazione ?? ''} @input=${(e: Event) => a.bozza(r.chiave, 'motivazione', (e.target as HTMLTextAreaElement).value)}></textarea>
              ${s.puoAssistente.get() ? html`<button class="pulsante leggero suggerisci" ?disabled=${s.proposta.pending.get()}
                aria-label=${`${t('Suggerisci la motivazione')} ${r.indicatore.codice} ${r.valore.etichetta}`} @click=${() => a.suggerisci(r)}>
                ${s.proponendo.get() === r.chiave ? t('Scrivo…') : t('Suggerisci')}</button>` : nothing}
              ${r.valore.motivo ? html`<p class="motivo">${t('Respinto:')} ${r.valore.motivo}</p>` : nothing}</div></td>
            <td data-etichetta=${t('Scostamento')} class=${`cifra${r.valore.fuoriTarget ? ' fuori' : ''}`}>${numero(r.valore.scostamento, d)}</td>
            <td data-etichetta=${t('Stato')}><span class=${STATI[r.valore.stato].classe}>${traduci(STATI[r.valore.stato].etichetta)}</span></td>
            <td><div class="comandi-riga">${comandi(c, a, r)}</div></td>
          </tr>`;
        })}</tbody></table>` : s.lettura.data.get() ? html`<p class="vuoto">${t('Nessun valore')}${s.filtro.get() ? ' in questo stato' : ''}.</p>` : nothing}
      <finestra-modale .aperta=${respingendo !== null} titolo=${t('Respingi il valore')} taglia="piccola" @chiusa=${() => a.chiudiRespingi()}
        .contenuto=${html`<div class="campo"><label for="motivo-rifiuto">${t('Motivo')}</label>
          <textarea id="motivo-rifiuto" rows="3" ${bind(s.motivo)}></textarea>
          <p class="nota">${respingendo ? `${respingendo.indicatore.codice} · ${respingendo.indicatore.nome}, ${respingendo.valore.etichetta}` : ''}</p></div>`}
        .azioni=${html`<button class="pulsante" @click=${() => a.chiudiRespingi()}>${t('Annulla')}</button>
          <button class="pulsante pericolo respingi" ?disabled=${!s.motivo.get().trim() || s.comando.pending.get()} @click=${() => a.respingi()}>${t('Respingi')}</button>`}
      ></finestra-modale>
    </div>`;
};
