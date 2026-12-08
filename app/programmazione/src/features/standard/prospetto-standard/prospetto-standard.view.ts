// prospetto-standard.view.ts
import { html, nothing, cssVars, t, traduci } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import type { FonteDellaRisposta, MisuraDelleEmissioni, RigaDelProspetto } from '@gen/api';
import { COPERTURE, FONTI, MISURE, fontiPer, perSezione } from '../standard.model';
import type { Ctx, Actions } from './prospetto-standard';

const valore = (e: Event) => (e.target as HTMLInputElement).value;
const numero = (x: number) => x.toLocaleString('it-IT', { maximumFractionDigits: 3 });

const risposta = (r: RigaDelProspetto) => {
  const x = r.risposta;
  if (!x) return html`<span class="nota">—</span>`;
  switch (x.fonte) {
    case 'indicatore': return html`<span>${x.valore === null || x.valore === undefined ? t('Nessun consuntivo validato') : html`<strong>${numero(x.valore)}</strong> ${x.unita ?? ''}`}</span>
      <small>${x.indicatore ? `${x.indicatore.codice} · ${x.indicatore.nome}` : ''}</small>
      ${r.unita && x.unita && r.unita !== x.unita ? html`<small class="attenzione">${t('Unità diversa da quella dello standard ({unita})', { unita: r.unita })}</small>` : nothing}`;
    case 'emissioni': return html`<span><strong>${numero(x.valore ?? 0)}</strong> ${x.unita ?? ''}</span>
      <small>${t('Inventario delle emissioni')} · ${traduci(MISURE[x.misura ?? 'totale'])}${x.provvisorio ? html` · <em>${t('provvisorio')}</em>` : nothing}</small>`;
    case 'testo': return html`<span class="testo">${x.testo}</span>`;
    case 'omesso': return html`<span class="testo">${t('Omesso')}: ${x.testo}</span>`;
  }
};

const editor = ({ s }: Ctx, a: Actions, r: RigaDelProspetto) => {
  const b = s.bozza.get()!;
  const indicatori = s.prospetto.data.get()?.indicatori ?? [];
  return html`<div class="editor">
    <div class="campo"><label for="risposta-fonte">${t('Fonte')}</label>
      <select id="risposta-fonte" @change=${(e: Event) => a.campo('fonte', valore(e) as FonteDellaRisposta)}>
        ${fontiPer(r.tipo).map((f) => html`<option value=${f} ?selected=${f === b.fonte}>${traduci(FONTI[f])}</option>`)}
      </select></div>
    ${b.fonte === 'indicatore' ? html`<div class="campo"><label for="risposta-indicatore">${t('Indicatore')}</label>
      <select id="risposta-indicatore" @change=${(e: Event) => a.campo('indicatore', valore(e))}>
        <option value="" ?selected=${!b.indicatore}>${t('Scegli…')}</option>
        ${indicatori.map((i) => html`<option value=${i.id} ?selected=${i.id === b.indicatore}>${i.codice} · ${i.nome}${i.unita ? ` (${i.unita})` : ''}</option>`)}
      </select></div>` : nothing}
    ${b.fonte === 'emissioni' ? html`<div class="campo"><label for="risposta-misura">${t('Che cosa')}</label>
      <select id="risposta-misura" @change=${(e: Event) => a.campo('misura', valore(e) as MisuraDelleEmissioni)}>
        ${(Object.keys(MISURE) as MisuraDelleEmissioni[]).map((m) => html`<option value=${m} ?selected=${m === b.misura}>${traduci(MISURE[m])}</option>`)}
      </select></div>` : nothing}
    ${b.fonte === 'testo' || b.fonte === 'omesso' ? html`<div class="campo"><label for="risposta-testo">${b.fonte === 'omesso' ? t('Motivo dell\'omissione') : t('Testo')}</label>
      <textarea id="risposta-testo" rows=${b.fonte === 'testo' ? 6 : 3} .value=${b.testo} @input=${(e: Event) => a.campo('testo', valore(e))}></textarea></div>` : nothing}
    ${b.fonte === 'testo' && s.puoAssistente.get() ? html`<div class="comandi"><button class="pulsante" ?disabled=${s.proposta.pending.get()} @click=${() => a.suggerisci()}>
      ${s.proposta.pending.get() ? t('Scrivo…') : t('Suggerisci con l\'assistente')}</button>
      ${s.proposta.data.get() ? html`<span class="nota">${t('Proposta del modello {modello}: da verificare.', { modello: s.proposta.data.get()!.modello })}</span>` : nothing}</div>` : nothing}
    ${s.proposta.error.get() ? html`<p class="avviso errore" role="alert">${messaggio(s.proposta.error.get())}</p>` : nothing}
    ${s.avviso.get() ? html`<p class="avviso errore" role="alert">${s.avviso.get()}</p>` : nothing}
    <div class="comandi"><button class="pulsante primario" ?disabled=${s.comando.pending.get()} @click=${() => a.salva()}>${t('Salva la risposta')}</button>
      <button class="pulsante" @click=${() => a.chiudi()}>${t('Annulla')}</button></div>
  </div>`;
};

export default (c: Ctx, a: Actions) => {
  const { s } = c;
  const p = s.prospetto.data.get()?.prospetto;
  const errore = s.lettura.error.get() ?? s.prospetto.error.get() ?? s.comando.error.get();
  return html`
    <div class="pagina">
      <div class="intestazione"><h1>${t('Standard di rendicontazione')}</h1>
        <div class="scelte">
          ${s.catalogo.get().length > 1 ? html`<div class="campo"><label for="prospetto-standard">${t('Standard')}</label>
            <select id="prospetto-standard" @change=${(e: Event) => a.scegli('standard', valore(e))}>
              ${s.catalogo.get().map((x) => html`<option value=${x.codice} ?selected=${x.codice === s.standard.get()}>${x.etichetta}</option>`)}
            </select></div>` : nothing}
          ${s.esercizi.get().length ? html`<div class="campo"><label for="prospetto-esercizio">${t('Esercizio')}</label>
            <select id="prospetto-esercizio" @change=${(e: Event) => a.scegli('esercizio', valore(e))}>
              ${s.esercizi.get().map((x) => html`<option value=${x.id} ?selected=${x.id === s.esercizio.get()}>${x.anno}</option>`)}
            </select></div>` : nothing}
        </div>
      </div>
      ${errore ? html`<p class="avviso errore" role="alert">${messaggio(errore)}</p>` : nothing}
      ${s.prospetto.pending.get() && !p ? html`<p class="nota">${t('Carico…')}</p>` : nothing}
      ${p ? html`
        <section class="carta conti">
          <h2>${p.etichetta}</h2>
          <div class="copertura"><span class="barra" role="img" aria-label=${`${p.conti.copertura}%`}><span class="riempita" ${cssVars({ '--quota': `${p.conti.copertura}%` })}></span></span>
            <strong>${numero(p.conti.copertura)}%</strong> <span class="nota">${t('dei requisiti obbligatori coperti od omessi')}</span></div>
          <ul class="numeri">
            <li><strong>${p.conti.coperti}</strong> ${t('coperti')}</li><li><strong>${p.conti.omessi}</strong> ${t('omessi')}</li>
            <li><strong>${p.conti.senzaValore}</strong> ${t('senza valore')}</li><li><strong>${p.conti.mancanti}</strong> ${t('mancanti')}</li>
            <li><strong>${p.conti.approvati}</strong> ${t('approvati')}</li><li class="nota">${t('{n} requisiti, {o} obbligatori', { n: String(p.conti.requisiti), o: String(p.conti.obbligatori) })}</li>
          </ul>
        </section>
        ${perSezione(p.righe).map((g) => html`<section class="carta sezione">
          ${g.sezione ? html`<h2>${g.sezione}</h2>` : nothing}
          <ul class="requisiti">${g.righe.map((r) => html`<li>
            <div class="riga">
              <div class="cosa"><span class="codice">${r.requisito}</span> <strong>${r.titolo}</strong>
                <small>${r.tipo === 'quantitativo' ? t('Quantitativo') : t('Qualitativo')}${r.unita ? ` · ${r.unita}` : ''}${r.obbligatorio ? ` · ${t('obbligatorio')}` : ''}</small></div>
              <div class="valore">${risposta(r)}</div>
              <div class="stati"><span class=${COPERTURE[r.copertura].classe}>${traduci(COPERTURE[r.copertura].etichetta)}</span>
                ${r.risposta?.stato === 'approvata' ? html`<span class="stato ok" title=${r.risposta.approvataDa ?? ''}>${t('Approvata')}</span>` : nothing}</div>
              <div class="comandi">
                ${p.puoi.rispondere && s.aperto.get() !== r.requisito ? html`<button class="pulsante" @click=${() => a.apri(r)}>${r.risposta ? t('Cambia') : t('Rispondi')}</button>` : nothing}
                ${p.puoi.approvare && r.risposta && r.risposta.stato !== 'approvata' ? html`<button class="pulsante primario" ?disabled=${s.comando.pending.get()} @click=${() => a.approva(r.risposta!.id)}>${t('Approva')}</button>` : nothing}
                ${p.puoi.rispondere && r.risposta ? html`<button class="pulsante pericolo" ?disabled=${s.comando.pending.get()} @click=${() => a.togli(r.risposta!.id)}>${t('Togli')}</button>` : nothing}
              </div>
            </div>
            ${s.aperto.get() === r.requisito && s.bozza.get() ? editor(c, a, r) : nothing}
          </li>`)}</ul>
        </section>`)}` : nothing}
    </div>`;
};
