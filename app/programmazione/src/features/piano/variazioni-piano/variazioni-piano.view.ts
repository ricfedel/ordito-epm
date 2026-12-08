// variazioni-piano.view.ts
import { html, bind, nothing, t, traduci } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import { descrivi, STATI_VARIAZIONE } from '../variazioni.model';
import type { Ctx, Actions } from './variazioni-piano';

export default ({ s, p }: Ctx, a: Actions) => {
  const v = s.variazione.get();
  const aperta = v?.stato === 'aperta';
  const fermo = s.comando.pending.get();
  const errore = s.lettura.error.get() ?? s.comando.error.get();
  return html`
    <div class="pagina">
      <div class="intestazione"><h1>${t('Variazioni del piano')}</h1>
        <div class="comandi"><a class="pulsante" href=${`/piano/${p.albero.get()}`}>${t('Programmazione')}</a>
          <a class="pulsante" href=${`/piano/${p.albero.get()}/storia`}>${t('Storia')}</a></div></div>
      ${errore ? html`<p class="avviso errore" role="alert">${messaggio(errore)}</p>` : nothing}
      ${s.lettura.pending.get() && !s.lettura.data.get() ? html`<p class="nota">${t('Carico…')}</p>` : nothing}
      <div class="due">
        <div class="sinistra">
          <nav class="carta elenco" aria-label=${t('Variazioni')}>
            ${s.variazioni.get().length ? html`<ol>${s.variazioni.get().map((x) => html`<li>
              <button class=${`voce${x.id === v?.id ? ' scelta' : ''}`} aria-current=${x.id === v?.id ? 'true' : 'false'} @click=${() => a.scegli(x.id)}>
                <span class="numero">${x.numero}</span> ${x.nome} <span class=${STATI_VARIAZIONE[x.stato].classe}>${traduci(STATI_VARIAZIONE[x.stato].etichetta)}</span>
              </button></li>`)}</ol>` : html`<p class="vuoto">${t('Nessuna variazione.')}</p>`}
          </nav>
          <form class="carta nuova" @submit=${(e: SubmitEvent) => { e.preventDefault(); void a.crea(); }}>
            <h2>${t('Variazione nuova')}</h2>
            <div class="campo"><label for="variazione-nome">${t('Nome')}</label><input id="variazione-nome" required ${bind(s.nome)} /></div>
            <div class="campo"><label for="variazione-atto">${t('Atto (facoltativo)')}</label><input id="variazione-atto" placeholder=${t('Delibera di Giunta n. …')} ${bind(s.atto)} /></div>
            <div><button class="pulsante primario" ?disabled=${fermo || !s.nome.get().trim()}>${t('Crea')}</button></div>
          </form>
        </div>
        <section class="carta dettaglio">
          ${v ? html`
            <h2>${v.numero} · ${v.nome}</h2>
            <p class="nota"><span class=${STATI_VARIAZIONE[v.stato].classe}>${traduci(STATI_VARIAZIONE[v.stato].etichetta)}</span>
              ${v.atto ? html` · ${v.atto}` : nothing}${v.revisione ? html` · ${t('revisione')} ${v.revisione}` : nothing}${v.creataDa ? html` · ${v.creataDa}` : nothing}</p>
            ${v.motivo ? html`<p class="motivo">${t('Respinta:')} ${v.motivo}</p>` : nothing}
            ${v.proposte.length ? html`<ol class="proposte">${v.proposte.map((x) => html`<li>
              <span>${descrivi(s.contesto.get(), x.proposta)}</span>
              ${aperta ? html`<button class="pulsante leggero" ?disabled=${fermo} aria-label=${`${t('Togli')} ${x.ordine}`} @click=${() => a.togli(x.id)}>${t('Togli')}</button>` : nothing}
            </li>`)}</ol>` : html`<p class="vuoto">${t('Nessuna proposta.')}</p>`}
            ${aperta ? html`<div class="comandi">
              <button class="pulsante" ?disabled=${fermo} @click=${() => a.apriProposta()}>${t('Aggiungi una proposta')}</button>
              <button class="pulsante primario" ?disabled=${fermo || !v.proposte.length} @click=${() => a.approva()}>${t('Approva')}</button>
              <button class="pulsante pericolo" ?disabled=${fermo} @click=${() => a.apriRespingi()}>${t('Respingi')}</button></div>` : nothing}`
          : html`<p class="vuoto">${t('Scegli o crea una variazione.')}</p>`}
        </section>
      </div>
      <proposta-variazione .aperta=${s.proponendo.get()} variazione=${v?.id ?? ''} .contesto=${s.contesto.get()} .tipo=${s.lettura.data.get()?.tipo ?? null}
        @proposta=${() => a.proposta()} @chiusa=${() => a.chiudiProposta()}></proposta-variazione>
      <finestra-modale .aperta=${s.respingendo.get()} titolo=${t('Respingi la variazione')} taglia="piccola" @chiusa=${() => a.chiudiRespingi()}
        .contenuto=${html`<div class="campo"><label for="variazione-motivo">${t('Motivo')}</label><textarea id="variazione-motivo" rows="3" ${bind(s.motivo)}></textarea></div>`}
        .azioni=${html`<button class="pulsante" @click=${() => a.chiudiRespingi()}>${t('Annulla')}</button>
          <button class="pulsante pericolo respingi" ?disabled=${!s.motivo.get().trim() || fermo} @click=${() => a.respingi()}>${t('Respingi')}</button>`}
      ></finestra-modale>
    </div>`;
};
