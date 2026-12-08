// programmazione-piano.view.ts
import { html, nothing, cssVars, t } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import { ammesseSotto } from '../piano.model';
import type { Ctx, Actions } from './programmazione-piano';

export default ({ s, p }: Ctx, a: Actions) => {
  const letto = s.lettura.data.get()?.letto;
  const nodo = s.nodo.get();
  const errore = s.lettura.error.get() ?? s.comando.error.get();
  return html`
    <div class="pagina">
      <div class="intestazione">
        <h1>${s.tipo.get()?.etichetta ?? t('Programmazione')}</h1>
        <div class="comandi">
          <a class="pulsante" href="/piano">${t('Tutti i piani')}</a>
          <a class="pulsante" href=${`/piano/${p.albero.get()}/consuntivi`}>${t('Consuntivazione')}</a>
          <a class="pulsante" href=${`/piano/${p.albero.get()}/variazioni`}>${t('Variazioni')}</a>
          <a class="pulsante" href=${`/piano/${p.albero.get()}/storia`}>${t('Storia')}</a>
          <a class="pulsante" href=${`/piano/${p.albero.get()}/relazione`}>${t('Relazione')}</a>
          <button class="pulsante primario" @click=${() => a.apriAggiunta(null)}>${t('Nodo in radice')}</button>
        </div>
      </div>
      ${errore ? html`<p class="avviso errore" role="alert">${messaggio(errore)}</p>` : nothing}
      ${s.lettura.pending.get() && !letto ? html`<p class="nota">${t('Carico…')}</p>` : nothing}
      <div class="due">
        <nav class="carta nodi" aria-label=${t('Nodi dell\'albero')}>
          ${s.nodi.get().length ? html`<ol>${s.nodi.get().map((n) => html`
            <li class=${n.chiusoIl ? 'chiuso' : ''} ${cssVars({ '--rientro': String(n.profondita) })}>
              <button class=${`voce${n.id === nodo?.id ? ' scelta' : ''}`} aria-current=${n.id === nodo?.id ? 'true' : 'false'}
                @click=${() => a.scegli(n.id)}>
                <span class="posizione">${n.posizione}</span> ${n.titolo ?? n.codice}
              </button>
            </li>`)}</ol>` : html`<p class="vuoto">${t('L\'albero è vuoto: aggiungi un nodo in radice.')}</p>`}
        </nav>
        <section class="dettaglio">
          ${nodo ? html`
            <div class="carta testata">
              <h2>${nodo.titolo ?? nodo.codice}</h2>
              <p class="nota">${t('Posizione')} ${nodo.posizione} ${t('· codice')} ${nodo.codice}${nodo.chiusoIl ? t(' · chiuso') : ''}</p>
              <div class="comandi">
                ${nodo.chiusoIl ? nothing : html`
                <button class="pulsante" ?disabled=${!ammesseSotto(s.tipo.get(), nodo).length} @click=${() => a.apriAggiunta(nodo)}>${t('Aggiungi sotto')}</button>
                <button class="pulsante pericolo" ?disabled=${s.comando.pending.get()} @click=${() => a.chiudiNodo(nodo.id)}>${t('Chiudi il nodo')}</button>`}
                <a class="pulsante" href=${`/piano/${p.albero.get()}/nodi/${nodo.id}/storia`}>${t('Storia del nodo')}</a>
              </div>
            </div>
            ${s.portaIndicatori.get() ? html`<indicatori-nodo .nodo=${nodo} .indicatori=${s.indicatori.get()}
              @cambiato=${() => a.carica()}></indicatori-nodo>` : html`<p class="nota">${t('Questo nodo non porta indicatori.')}</p>`}`
          : html`<p class="vuoto">${t('Scegli un nodo.')}</p>`}
        </section>
      </div>
      <nuovo-nodo .aperta=${s.aggiunta.get() !== undefined} albero=${p.albero.get()} .padre=${s.aggiunta.get() ?? null}
        .scala=${ammesseSotto(s.tipo.get(), s.aggiunta.get() ?? null)} esercizio=${letto?.albero.esercizio ?? ''}
        @aggiunto=${(e: CustomEvent<string>) => a.aggiunto(e.detail)} @chiusa=${() => a.chiudiAggiunta()}></nuovo-nodo>
    </div>`;
};
