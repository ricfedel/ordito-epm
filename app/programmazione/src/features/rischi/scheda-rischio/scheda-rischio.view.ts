// scheda-rischio.view.ts
import { html, nothing, t, traduci } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import type { MatriceDeiRischi, RischioDelRegistro, StatoDellaMisura, ValutazioneDelRischio } from '@gen/api';
import { etichettaDelLivello, scelteDellaScala, STATI_MISURA, tonoDelLivello } from '../rischi.model';
import type { Ctx, Actions } from './scheda-rischio';

const valore = (e: Event) => (e.target as HTMLInputElement).value;
const quando = (s: string) => new Date(s).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });
const giorno = (s: string | null | undefined) => (s ? new Date(`${s}T00:00:00`).toLocaleDateString('it-IT') : '—');

const valutazione = (m: MatriceDeiRischi | undefined, v: ValutazioneDelRischio) => html`<span class=${`stato ${tonoDelLivello(m, v.livello)}`}>${etichettaDelLivello(m, v.livello)}</span>
  <span class="nota">P ${v.probabilita} × I ${v.impatto} = ${v.punteggio}</span>`;

const scelta = (id: string, etichetta: string, attuale: string, scelte: { valore: string | number; etichetta: string }[], cambia: (v: string) => void, vuota?: string) => html`
  <div class="campo"><label for=${id}>${etichetta}</label>
    <select id=${id} @change=${(e: Event) => cambia(valore(e))}>
      ${vuota !== undefined ? html`<option value="" ?selected=${!attuale}>${vuota}</option>` : nothing}
      ${scelte.map((x) => html`<option value=${x.valore} ?selected=${String(x.valore) === attuale}>${x.etichetta}</option>`)}
    </select></div>`;

const modifica = ({ s }: Ctx, a: Actions, m: MatriceDeiRischi) => {
  const x = s.campi.get();
  return html`<section class="carta"><h2>${t('Il rischio')}</h2>
    <div class="campo"><label for="rischio-titolo">${t('Titolo')}</label><input id="rischio-titolo" .value=${x.titolo} @input=${(e: Event) => a.campo('titolo', valore(e))} /></div>
    <div class="campo"><label for="rischio-descrizione">${t('Descrizione')}</label>
      <textarea id="rischio-descrizione" rows="3" .value=${x.descrizione} @input=${(e: Event) => a.campo('descrizione', valore(e))}></textarea></div>
    <div class="due">
      ${m.categorie?.length ? scelta('rischio-categoria', t('Categoria'), x.categoria, m.categorie.map((c) => ({ valore: c.codice, etichetta: c.etichetta })), (v) => a.campo('categoria', v), t('Nessuna')) : nothing}
      ${s.persone.get().length ? scelta('rischio-responsabile', t('Responsabile'), x.responsabile, s.persone.get().map((p) => ({ valore: p.id, etichetta: p.nome })), (v) => a.campo('responsabile', v), t('Nessuno')) : nothing}
      ${scelta('rischio-probabilita', t('Probabilità inerente'), x.probabilita, scelteDellaScala(m.probabilita), (v) => a.campo('probabilita', v))}
      ${scelta('rischio-impatto', t('Impatto inerente'), x.impatto, scelteDellaScala(m.impatto), (v) => a.campo('impatto', v))}
    </div>
    <div class="comandi"><button class="pulsante primario" ?disabled=${s.comando.pending.get() || !x.titolo.trim()} @click=${() => a.salva()}>${t('Salva')}</button></div>
  </section>`;
};

const riesami = ({ s }: Ctx, a: Actions, m: MatriceDeiRischi, r: RischioDelRegistro) => {
  const x = s.riesame.get();
  return html`<section class="carta"><h2>${t('Riesami')}</h2>
    ${r.puoi.riesame ? html`<div class="due">
        ${scelta('riesame-probabilita', t('Probabilità residua'), x.probabilita, scelteDellaScala(m.probabilita), (v) => a.campoRiesame('probabilita', v))}
        ${scelta('riesame-impatto', t('Impatto residuo'), x.impatto, scelteDellaScala(m.impatto), (v) => a.campoRiesame('impatto', v))}
      </div>
      <div class="campo"><label for="riesame-nota">${t('Nota')}</label><input id="riesame-nota" .value=${x.nota} @input=${(e: Event) => a.campoRiesame('nota', valore(e))} /></div>
      <div class="comandi"><button class="pulsante primario" ?disabled=${s.comando.pending.get()} @click=${() => a.riesamina()}>${t('Registra il riesame')}</button></div>` : nothing}
    ${r.riesami.length ? html`<ul class="elenco">${r.riesami.map((x) => html`<li>
      <span class="nota">${quando(x.quando)} · ${x.autore}</span> ${valutazione(m, x.valutazione)}${x.nota ? html`<div>${x.nota}</div>` : nothing}</li>`)}</ul>`
      : html`<p class="vuoto">${t('Nessun riesame: l\'attuale è l\'inerente.')}</p>`}
  </section>`;
};

const misure = ({ s }: Ctx, a: Actions, r: RischioDelRegistro) => {
  const x = s.misura.get();
  return html`<section class="carta"><h2>${t('Misure di trattamento')}</h2>
    ${r.misure.length ? html`<ul class="elenco">${r.misure.map((mi) => html`<li class="misura">
      <div class="cosa"><strong>${mi.descrizione}</strong>
        <span class="nota">${mi.responsabile?.nome ?? t('Senza responsabile')} · ${t('scadenza')} ${giorno(mi.scadenza)}${mi.fattaIl ? html` · ${t('fatta il')} ${giorno(mi.fattaIl)}` : nothing}</span></div>
      ${mi.scaduta ? html`<span class="stato male">${t('Scaduta')}</span>` : nothing}
      ${mi.puoiAggiornare ? html`<label class="stato-misura">${t('Stato')}
          <select @change=${(e: Event) => a.statoMisura(mi.id, valore(e) as StatoDellaMisura)}>
            ${(Object.keys(STATI_MISURA) as StatoDellaMisura[]).map((k) => html`<option value=${k} ?selected=${k === mi.stato}>${traduci(STATI_MISURA[k].etichetta)}</option>`)}
          </select></label>`
        : html`<span class=${STATI_MISURA[mi.stato].classe}>${traduci(STATI_MISURA[mi.stato].etichetta)}</span>`}
    </li>`)}</ul>` : html`<p class="vuoto">${t('Nessuna misura.')}</p>`}
    ${r.puoi.misure ? html`<div class="nuova-misura">
      <div class="campo"><label for="misura-descrizione">${t('Misura nuova')}</label>
        <input id="misura-descrizione" .value=${x.descrizione} @input=${(e: Event) => a.campoMisura('descrizione', valore(e))} /></div>
      <div class="due">
        <div class="campo"><label for="misura-scadenza">${t('Scadenza')}</label>
          <input id="misura-scadenza" type="date" .value=${x.scadenza} @change=${(e: Event) => a.campoMisura('scadenza', valore(e))} /></div>
        ${s.persone.get().length ? scelta('misura-responsabile', t('Responsabile'), x.responsabile, s.persone.get().map((p) => ({ valore: p.id, etichetta: p.nome })), (v) => a.campoMisura('responsabile', v), t('Nessuno')) : nothing}
      </div>
      <div class="comandi"><button class="pulsante" ?disabled=${s.comando.pending.get() || !x.descrizione.trim()} @click=${() => a.aggiungiMisura()}>${t('Aggiungi la misura')}</button></div>
    </div>` : nothing}
  </section>`;
};

export default (c: Ctx, a: Actions) => {
  const { s } = c;
  const r = s.rischio.get();
  const m = s.matrice.get();
  const errore = s.lettura.error.get() ?? s.comando.error.get();
  return html`
    <div class="pagina">
      <div class="intestazione"><h1>${r ? `${r.codice} · ${r.titolo}` : t('Rischio')}</h1>
        <div class="comandi"><a class="pulsante" href="/rischi">${t('Registro dei rischi')}</a></div></div>
      ${errore ? html`<p class="avviso errore" role="alert">${messaggio(errore)}</p>` : nothing}
      ${s.lettura.pending.get() && !r ? html`<p class="nota">${t('Carico…')}</p>` : nothing}
      ${r && m ? html`
        <div class="carta testata">
          <dl>
            <div><dt>${t('Nodo')}</dt><dd><span class="posizione">${r.nodo.posizione}</span> ${r.nodo.titolo ?? r.nodo.codice}</dd></div>
            <div><dt>${t('Categoria')}</dt><dd>${m.categorie?.find((x) => x.codice === r.categoria)?.etichetta ?? r.categoria ?? '—'}</dd></div>
            <div><dt>${t('Responsabile')}</dt><dd>${r.responsabile?.nome ?? '—'}</dd></div>
            <div><dt>${t('Stato')}</dt><dd>${r.stato === 'chiuso' ? t('Chiuso') : t('Aperto')}</dd></div>
            <div><dt>${t('Inerente')}</dt><dd>${valutazione(m, r.inerente)}</dd></div>
            <div><dt>${t('Attuale')}</dt><dd>${valutazione(m, r.residuo ?? r.inerente)}</dd></div>
          </dl>
          ${r.descrizione ? html`<p>${r.descrizione}</p>` : nothing}
          ${r.motivo ? html`<p class="nota">${r.stato === 'chiuso' ? t('Chiuso') : t('Riaperto')}: ${r.motivo}</p>` : nothing}
        </div>
        ${r.puoi.modificare ? modifica(c, a, m) : nothing}
        ${riesami(c, a, m, r)}
        ${misure(c, a, r)}
        ${r.puoi.chiudi || r.puoi.riapri ? html`<section class="carta">
          <div class="campo"><label for="rischio-motivo">${r.puoi.chiudi ? t('Motivo della chiusura') : t('Motivo della riapertura')}</label>
            <textarea id="rischio-motivo" rows="2" .value=${s.motivo.get()} @input=${(e: Event) => a.scriviMotivo(valore(e))}></textarea></div>
          <div class="comandi">
            ${r.puoi.chiudi ? html`<button class="pulsante pericolo" ?disabled=${s.comando.pending.get() || !s.motivo.get().trim()} @click=${() => a.chiudi()}>${t('Chiudi il rischio')}</button>` : nothing}
            ${r.puoi.riapri ? html`<button class="pulsante" ?disabled=${s.comando.pending.get() || !s.motivo.get().trim()} @click=${() => a.riapri()}>${t('Riapri il rischio')}</button>` : nothing}
          </div></section>` : nothing}` : nothing}
    </div>`;
};
