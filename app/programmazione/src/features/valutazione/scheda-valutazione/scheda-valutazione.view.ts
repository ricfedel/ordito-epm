// scheda-valutazione.view.ts
import { html, nothing, t, traduci } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import type { SchedaDiValutazione } from '@gen/api';
import { punteggio, STATI_SCHEDA } from '../valutazione.model';
import type { Ctx, Actions } from './scheda-valutazione';

const valore = (e: Event) => (e.target as HTMLInputElement).value;

const obiettivi = ({ s }: Ctx, a: Actions, sc: SchedaDiValutazione, etichetta: string) => {
  const modifica = sc.puoi.obiettivi;
  const scelti = new Set(s.obiettivi.get().map((o) => o.nodo));
  return html`<section class="carta"><h2>${etichetta}</h2>
    ${modifica ? html`
      ${s.obiettivi.get().length ? html`<ul class="righe">${s.obiettivi.get().map((o) => html`<li>
        <span class="cosa">${o.etichetta}</span>
        <label class="peso">${t('Peso')} <input inputmode="decimal" .value=${o.peso} @change=${(e: Event) => a.peso(o.nodo, valore(e))} /></label>
        <button class="pulsante" @click=${() => a.togliObiettivo(o.nodo)}>${t('Togli')}</button></li>`)}</ul>`
        : html`<p class="vuoto">${t('Nessun obiettivo: scegline uno qui sotto.')}</p>`}
      <div class="aggiungi"><label for="scheda-candidato">${t('Aggiungi un obiettivo')}</label>
        <select id="scheda-candidato" @change=${(e: Event) => { a.aggiungiObiettivo(valore(e)); (e.target as HTMLSelectElement).value = ''; }}>
          <option value="">${t('Scegli…')}</option>
          ${s.candidati.get().filter((n) => !scelti.has(n.id)).map((n) => html`<option value=${n.id}>${n.posizione} ${n.titolo ?? n.codice}</option>`)}
        </select></div>
      <div class="comandi"><button class="pulsante primario" ?disabled=${s.comando.pending.get()} @click=${() => a.salvaObiettivi()}>${t('Salva gli obiettivi')}</button></div>`
    : sc.obiettivi.length ? html`<table class="tabella">
        <thead><tr><th scope="col">${t('Obiettivo')}</th><th scope="col">${t('Peso')}</th><th scope="col">${t('Raggiungimento')}</th></tr></thead>
        <tbody>${sc.obiettivi.map((o) => html`<tr>
          <td data-etichetta=${t('Obiettivo')}><span class="posizione">${o.posizione}</span> ${o.titolo ?? o.codice}</td>
          <td data-etichetta=${t('Peso')}>${punteggio(o.peso)}</td>
          <td data-etichetta=${t('Raggiungimento')}>${o.raggiungimento === null || o.raggiungimento === undefined ? '—' : `${punteggio(o.raggiungimento)}%`}</td>
        </tr>`)}</tbody></table>`
    : html`<p class="vuoto">${t('Nessun obiettivo assegnato.')}</p>`}
  </section>`;
};

const comportamenti = ({ s }: Ctx, a: Actions, sc: SchedaDiValutazione) => {
  const parte = s.comportamenti.get();
  if (!parte) return nothing;
  const modifica = sc.puoi.voci;
  const dati = new Map(sc.voci.map((v) => [v.codice, v]));
  return html`<section class="carta"><h2>${parte.etichetta}</h2>
    ${parte.scala ? html`<p class="nota">${t('Punteggi da {min} a {max}', { min: String(parte.scala.min), max: String(parte.scala.max) })}</p>` : nothing}
    <ul class="voci">${(parte.voci ?? []).map((v) => {
      const bozza = s.voci.get().get(v.codice) ?? { punteggio: '', nota: '' };
      const d = dati.get(v.codice);
      return html`<li>
        <div class="cosa"><strong>${v.etichetta}</strong>${v.descrizione ? html`<small>${v.descrizione}</small>` : nothing}</div>
        ${modifica ? html`
          <label class="punti">${t('Punteggio')} <input inputmode="decimal" .value=${bozza.punteggio} @change=${(e: Event) => a.voce(v.codice, 'punteggio', valore(e))} /></label>
          <label class="nota-voce">${t('Nota')} <input .value=${bozza.nota} @change=${(e: Event) => a.voce(v.codice, 'nota', valore(e))} /></label>`
        : html`<span class="punti">${punteggio(d?.punteggio)}</span>${d?.nota ? html`<span class="nota-voce">${d.nota}</span>` : nothing}`}
      </li>`;
    })}</ul>
    ${modifica ? html`<div class="comandi"><button class="pulsante primario" ?disabled=${s.comando.pending.get()} @click=${() => a.salvaVoci()}>${t('Salva i punteggi')}</button></div>` : nothing}
  </section>`;
};

export default (c: Ctx, a: Actions) => {
  const { s } = c;
  const sc = s.scheda.get();
  const errore = s.lettura.error.get() ?? s.comando.error.get();
  const puoi = sc?.puoi;
  const testo = puoi?.valuta ? t('Nota del valutatore') : puoi?.riapri ? t('Motivo della riapertura') : puoi?.chiudi ? t('Il tuo commento') : null;
  return html`
    <div class="pagina">
      <div class="intestazione"><h1>${sc?.modello.etichetta ?? t('Scheda di valutazione')}</h1>
        <div class="comandi"><a class="pulsante" href="/valutazione">${t('Tutte le schede')}</a></div></div>
      ${errore ? html`<p class="avviso errore" role="alert">${messaggio(errore)}</p>` : nothing}
      ${s.avviso.get() ? html`<p class="avviso errore" role="alert">${s.avviso.get()}</p>` : nothing}
      ${s.lettura.pending.get() && !sc ? html`<p class="nota">${t('Carico…')}</p>` : nothing}
      ${sc ? html`
        <div class="carta testata">
          <dl>
            <div><dt>${t('Persona')}</dt><dd>${sc.persona.nome}</dd></div>
            <div><dt>${t('Valutatore')}</dt><dd>${sc.valutatore.nome}</dd></div>
            <div><dt>${t('Stato')}</dt><dd><span class=${STATI_SCHEDA[sc.stato].classe}>${traduci(STATI_SCHEDA[sc.stato].etichetta)}</span></dd></div>
            <div><dt>${sc.provvisorio ? t('Punteggio provvisorio') : t('Punteggio')}</dt><dd class="totale">${punteggio(sc.punteggio)}</dd></div>
          </dl>
          <ul class="parti">${sc.parti.map((p) => html`<li>
            ${sc.modello.parti.find((x) => x.tipo === p.tipo)?.etichetta ?? p.tipo} (${punteggio(p.peso)}%): <strong>${punteggio(p.punteggio)}</strong></li>`)}</ul>
          ${sc.motivo && sc.stato === 'assegnata' ? html`<p class="nota">${t('Riaperta')}: ${sc.motivo}</p>` : nothing}
          ${sc.nota ? html`<p><strong>${t('Nota del valutatore')}</strong>: ${sc.nota}</p>` : nothing}
          ${sc.commento ? html`<p><strong>${t('Commento del valutato')}</strong>: ${sc.commento}</p>` : nothing}
        </div>
        ${sc.modello.parti.some((p) => p.tipo === 'obiettivi') ? obiettivi(c, a, sc, sc.modello.parti.find((p) => p.tipo === 'obiettivi')!.etichetta) : nothing}
        ${comportamenti(c, a, sc)}
        ${puoi && (puoi.assegna || puoi.valuta || puoi.riapri || puoi.chiudi) ? html`<section class="carta azioni">
          ${testo ? html`<div class="campo"><label for="scheda-testo">${testo}</label>
            <textarea id="scheda-testo" rows="3" .value=${s.testo.get()} @input=${(e: Event) => a.scriviTesto(valore(e))}></textarea></div>` : nothing}
          <div class="comandi">
            ${puoi.assegna ? html`<button class="pulsante primario" ?disabled=${s.comando.pending.get()} @click=${() => a.transita('assegna')}>${t('Assegna la scheda')}</button>` : nothing}
            ${puoi.valuta ? html`<button class="pulsante primario" ?disabled=${s.comando.pending.get()} @click=${() => a.transita('valuta')}>${t('Valuta')}</button>` : nothing}
            ${puoi.riapri ? html`<button class="pulsante" ?disabled=${s.comando.pending.get() || !s.testo.get().trim()} @click=${() => a.transita('riapri')}>${t('Riapri')}</button>` : nothing}
            ${puoi.chiudi ? html`<button class="pulsante primario" ?disabled=${s.comando.pending.get()} @click=${() => a.transita('chiudi')}>${t('Prendi visione')}</button>` : nothing}
          </div></section>` : nothing}` : nothing}
    </div>`;
};
