// storia-piano.view.ts
import { html, nothing, t } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import type { CampoDelPiano, CambioNelPiano, RevisioneDelPiano } from '@gen/api';
import { leggibile, nomeCampo } from '../variazioni.model';
import type { Ctx, Actions } from './storia-piano';

const CAMBI: Record<CambioNelPiano, string> = { nato: 'stato ok', chiuso: 'stato male', cambiato: 'stato colorato' };
const etichettaCambio = (c: CambioNelPiano) => (c === 'nato' ? t('Nato') : c === 'chiuso' ? t('Chiuso') : t('Cambiato'));
const quando = (r: RevisioneDelPiano) => new Date(r.quando).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' });
const titolo = (r: RevisioneDelPiano) => `${r.revisione} · ${r.nome ?? r.motivo} · ${quando(r)}`;
const campi = (cc: readonly CampoDelPiano[]) => cc.length ? html`<ul class="campi">${cc.map((c) => html`
  <li><strong>${nomeCampo(c)}</strong>: <del>${leggibile(c.prima)}</del> → <ins>${leggibile(c.dopo)}</ins></li>`)}</ul>` : nothing;

export default ({ s, p }: Ctx, a: Actions) => {
  const conf = s.confronto.data.get();
  const errore = s.revisioni.error.get() ?? s.confronto.error.get();
  const scelta = (quale: 'da' | 'a', etichetta: string) => html`<div class="campo"><label for=${`storia-${quale}`}>${etichetta}</label>
    <select id=${`storia-${quale}`} @change=${(e: Event) => a.scegli(quale, Number((e.target as HTMLSelectElement).value))}>
      ${s.inOrdine.get().map((r) => html`<option value=${r.revisione} ?selected=${s[quale].get() === r.revisione}>${titolo(r)}</option>`)}
    </select></div>`;
  return html`
    <div class="pagina">
      <div class="intestazione"><h1>${t('Storia del piano')}</h1>
        <div class="comandi"><a class="pulsante" href=${`/piano/${p.albero.get()}`}>${t('Programmazione')}</a>
          <a class="pulsante" href=${`/piano/${p.albero.get()}/variazioni`}>${t('Variazioni')}</a></div></div>
      ${errore ? html`<p class="avviso errore" role="alert">${messaggio(errore)}</p>` : nothing}
      ${s.revisioni.pending.get() && !s.revisioni.data.get() ? html`<p class="nota">${t('Carico…')}</p>` : nothing}
      ${s.elenco.get().length < 2 && s.revisioni.data.get() ? html`<p class="vuoto">${t('Il piano non è ancora cambiato.')}</p>` : nothing}
      ${s.elenco.get().length >= 2 ? html`<div class="carta scelte">${scelta('da', t('Dalla revisione'))}${scelta('a', t('Alla revisione'))}</div>` : nothing}
      ${s.da.get() >= s.a.get() && s.a.get() ? html`<p class="avviso">${t('La seconda revisione viene dopo la prima.')}</p>` : nothing}
      ${conf ? html`
        <section class="carta"><h2>${t('Nodi')}</h2>
          ${conf.nodi.length ? html`<ul class="cambi">${conf.nodi.map((n) => html`<li>
            <span class=${CAMBI[n.cambio]}>${etichettaCambio(n.cambio)}</span> <span class="posizione">${n.posizione}</span> ${n.titolo ?? n.codice}${campi(n.campi)}</li>`)}</ul>`
            : html`<p class="vuoto">${t('Nessun nodo cambiato.')}</p>`}
        </section>
        <section class="carta"><h2>${t('Indicatori')}</h2>
          ${conf.indicatori.length ? html`<ul class="cambi">${conf.indicatori.map((i) => html`<li>
            <span class=${CAMBI[i.cambio]}>${etichettaCambio(i.cambio)}</span> ${i.codice} · ${i.nome}${campi(i.campi)}</li>`)}</ul>`
            : html`<p class="vuoto">${t('Nessun indicatore cambiato.')}</p>`}
        </section>` : nothing}
      <section class="carta"><h2>${t('Revisioni')}</h2>
        <table class="tabella"><thead><tr><th scope="col">${t('Revisione')}</th><th scope="col">${t('Quando')}</th><th scope="col">${t('Chi')}</th>
          <th scope="col">${t('Che cosa')}</th></tr></thead>
          <tbody>${s.elenco.get().map((r) => html`<tr>
            <td data-etichetta=${t('Revisione')}>${r.revisione}</td><td data-etichetta=${t('Quando')}>${quando(r)}</td>
            <td data-etichetta=${t('Chi')}>${r.autore}</td>
            <td data-etichetta=${t('Che cosa')}>${r.nome ? html`<strong>${r.nome}</strong>${r.atto ? html` · ${r.atto}` : nothing}` : r.motivo}${r.nota ? html` · ${r.nota}` : nothing}</td>
          </tr>`)}</tbody></table>
      </section>
    </div>`;
};
