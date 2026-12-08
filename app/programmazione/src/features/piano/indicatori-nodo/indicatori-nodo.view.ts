// indicatori-nodo.view.ts
import { html, nothing, t, traduci } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import { ANDAMENTI, numero, PERIODICITA, STATI } from '../piano.model';
import type { Ctx, Actions } from './indicatori-nodo';

export default ({ s, p }: Ctx, a: Actions) => {
  const scheda = s.scheda.get();
  const aperto = !p.nodo.get().chiusoIl;
  return html`
    <section class="carta">
      <div class="intestazione"><h2>${t('Indicatori')}</h2>
        ${aperto ? html`<div class="comandi"><button class="pulsante primario nuovo" @click=${() => a.apri(null)}>${t('Nuovo indicatore')}</button></div>` : nothing}
      </div>
      ${s.comando.error.get() ? html`<p class="avviso errore" role="alert">${messaggio(s.comando.error.get())}</p>` : nothing}
      ${p.indicatori.get().length ? nothing : html`<p class="vuoto">${t('Nessun indicatore su questo nodo.')}</p>`}
      ${p.indicatori.get().map((i) => html`
        <article class=${`indicatore${i.chiuso ? ' chiuso' : ''}`}>
          <h3>${i.codice} · ${i.nome}${i.chiuso ? html` <span class="stato">${t('Chiuso')}</span>` : nothing}</h3>
          <p class="nota">${[i.unita, ANDAMENTI.find((x) => x.valore === i.andamento)?.etichetta, PERIODICITA.find((x) => x.valore === i.periodicita)?.etichetta,
            i.base !== null && i.base !== undefined ? `base ${numero(i.base, i.decimali)}` : '', i.validazione ? 'con validazione' : ''].filter(Boolean).join(' · ')}</p>
          ${aperto && !i.chiuso ? html`<div class="comandi">
            <button class="pulsante modifica" @click=${() => a.apri(i)}>${t('Correggi')}</button>
            <button class="pulsante pericolo" ?disabled=${s.comando.pending.get()} @click=${() => a.chiudiIndicatore(i.id)}>${t('Chiudi')}</button></div>` : nothing}
          <table class="tabella">
            <thead><tr><th scope="col">${t('Periodo')}</th><th scope="col">${t('Target')}</th><th scope="col">${t('Consuntivo')}</th><th scope="col">${t('Stato')}</th></tr></thead>
            <tbody>${i.valori.map((v) => html`<tr>
              <td data-etichetta=${t('Periodo')}>${v.etichetta}</td>
              <td data-etichetta=${t('Target')}>${aperto && !i.chiuso
                ? html`<input class="numero" inputmode="decimal" aria-label=${`Target ${v.etichetta}`} .value=${numero(v.target, i.decimali)}
                    @change=${(e: Event) => a.target(i, v, (e.target as HTMLInputElement).value)} />`
                : numero(v.target, i.decimali)}</td>
              <td data-etichetta=${t('Consuntivo')}>${numero(v.consuntivo, i.decimali)}</td>
              <td data-etichetta=${t('Stato')}><span class=${STATI[v.stato].classe}>${traduci(STATI[v.stato].etichetta)}</span></td>
            </tr>`)}</tbody>
          </table>
        </article>`)}
    </section>
    <scheda-indicatore .aperta=${scheda !== undefined} nodo=${p.nodo.get().id} .indicatore=${scheda ?? null}
      @salvato=${() => a.salvato()} @chiusa=${() => a.chiudiScheda()}></scheda-indicatore>`;
};
