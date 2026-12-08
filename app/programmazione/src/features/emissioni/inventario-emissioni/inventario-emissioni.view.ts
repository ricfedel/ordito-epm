// inventario-emissioni.view.ts
import { html, nothing, cssVars, t, traduci } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import type { CatalogoDelleEmissioni, MisuraDaRiportare } from '@gen/api';
import { MESI, nomeDelMese, quantita, quote, tonnellate } from '../emissioni.model';
import type { Ctx, Actions, Inventario } from './inventario-emissioni';

const valore = (e: Event) => (e.target as HTMLInputElement).value;

const testata = ({ s }: Ctx, a: Actions, inv: Inventario) => html`<section class="carta testata">
  <div class="totale"><span class="nota">${t('Emissioni dell\'esercizio')}</span>
    <strong>${tonnellate(inv.tCo2e)} t CO2e</strong>
    <span class=${inv.stato === 'chiuso' ? 'stato' : 'stato colorato'}>${inv.stato === 'chiuso' ? t('Inventario chiuso') : t('Inventario aperto')}</span></div>
  <ul class="scope">${quote(inv.perScope).map((x) => html`<li>
    <span class="etichetta">${t('Scope {n}', { n: String(x.scope) })}</span>
    <span class="barra" role="img" aria-label=${`${x.quota}%`}><span class=${`riempita scope-${x.scope}`} ${cssVars({ '--quota': `${x.quota}%` })}></span></span>
    <span class="valore">${tonnellate(x.t)} t · ${x.quota}%</span></li>`)}</ul>
  ${inv.senzaFattore.length ? html`<p class="avviso" role="alert">${t('Senza un fattore per l\'anno, fuori dai totali: {fonti}', { fonti: inv.senzaFattore.join(', ') })}</p>` : nothing}
  ${inv.motivo && inv.stato === 'aperto' ? html`<p class="nota">${t('Riaperto')}: ${inv.motivo}</p>` : nothing}
  ${inv.puoi.chiudere ? html`<div class="comandi"><button class="pulsante primario" ?disabled=${s.comando.pending.get()} @click=${() => a.chiudi()}>${t('Chiudi l\'inventario')}</button></div>` : nothing}
  ${inv.puoi.riaprire ? html`<div class="riapri"><div class="campo"><label for="emissioni-motivo">${t('Motivo della riapertura')}</label>
      <input id="emissioni-motivo" .value=${s.motivo.get()} @input=${(e: Event) => a.scriviMotivo(valore(e))} /></div>
    <button class="pulsante" ?disabled=${s.comando.pending.get() || !s.motivo.get().trim()} @click=${() => a.riapri()}>${t('Riapri l\'inventario')}</button></div>` : nothing}
</section>`;

const totali = (inv: Inventario) => html`
  <section class="carta"><h2>${t('Per fonte')}</h2>
    <table class="tabella"><thead><tr><th scope="col">${t('Fonte')}</th><th scope="col">${t('Scope')}</th><th scope="col">${t('Attività')}</th>
      <th scope="col">${t('Fattore')}</th><th scope="col">t CO2e</th></tr></thead>
      <tbody>${inv.perFonte.map((f) => html`<tr>
        <td data-etichetta=${t('Fonte')}>${f.etichetta}</td><td data-etichetta=${t('Scope')}>${f.scope}</td>
        <td data-etichetta=${t('Attività')}>${quantita(f.quantita)} ${f.unita}</td>
        <td data-etichetta=${t('Fattore')}>${f.fattore === null || f.fattore === undefined ? '—' : `${quantita(f.fattore)} kg/${f.unita}`}</td>
        <td data-etichetta="t CO2e">${tonnellate(f.tCo2e)}</td></tr>`)}</tbody></table>
  </section>
  <div class="due">
    <section class="carta"><h2>${t('Per struttura')}</h2>
      <ul class="righe">${inv.perStruttura.map((x) => html`<li><span>${x.struttura ? html`<span class="posizione">${x.posizione}</span> ${x.titolo ?? ''}` : t('Senza struttura')}</span>
        <strong>${tonnellate(x.tCo2e)} t</strong></li>`)}</ul></section>
    <section class="carta"><h2>${t('Per mese')}</h2>
      <ul class="righe">${inv.perMese.map((x) => html`<li><span>${nomeDelMese(x.mese)}</span><strong>${tonnellate(x.tCo2e)} t</strong></li>`)}</ul></section>
  </div>`;

const dati = ({ s }: Ctx, a: Actions, inv: Inventario, catalogo: CatalogoDelleEmissioni | undefined) => {
  const fonte = (codice: string) => catalogo?.fonti.find((f) => f.codice === codice);
  const nodi = s.esercizio.data.get()?.nodi ?? [];
  const posizione = (id: string | null | undefined) => {
    if (!id) return '—';
    const n = nodi.find((x) => x.id === id) ?? inv.perStruttura.find((x) => x.struttura === id);
    return n ? `${n.posizione ?? ''} ${n.titolo ?? ''}` : '—';
  };
  const d = s.dato.get();
  return html`<section class="carta"><h2>${t('Dati di attività')}</h2>
    ${inv.dati.length ? html`<table class="tabella"><thead><tr><th scope="col">${t('Fonte')}</th><th scope="col">${t('Mese')}</th><th scope="col">${t('Struttura')}</th>
      <th scope="col">${t('Quantità')}</th><th scope="col">kg CO2e</th>${inv.puoi.correggere ? html`<th scope="col"><span class="nascosto">${t('Comandi')}</span></th>` : nothing}</tr></thead>
      <tbody>${inv.dati.map((x) => html`<tr>
        <td data-etichetta=${t('Fonte')}>${fonte(x.fonte)?.etichetta ?? x.fonte}${x.nota ? html`<small>${x.nota}</small>` : nothing}</td>
        <td data-etichetta=${t('Mese')}>${nomeDelMese(x.mese)}</td>
        <td data-etichetta=${t('Struttura')}>${posizione(x.struttura)}</td>
        <td class="quantita" data-etichetta=${t('Quantità')}>${inv.puoi.correggere
          ? html`<input class="numero" inputmode="decimal" aria-label=${t('Quantità')} .value=${quantita(x.quantita)} @change=${(e: Event) => a.correggi(x.id, valore(e))} />`
          : quantita(x.quantita)} ${fonte(x.fonte)?.unita ?? ''}</td>
        <td data-etichetta="kg CO2e">${x.kgCo2e === null || x.kgCo2e === undefined ? '—' : quantita(x.kgCo2e)}</td>
        ${inv.puoi.correggere ? html`<td><button class="pulsante pericolo" ?disabled=${s.comando.pending.get()} @click=${() => a.elimina(x.id)}>${t('Elimina')}</button></td>` : nothing}
      </tr>`)}</tbody></table>` : html`<p class="vuoto">${t('Nessun dato di attività.')}</p>`}
    ${inv.puoi.scrivere ? html`<form class="nuovo" @submit=${(e: SubmitEvent) => { e.preventDefault(); void a.aggiungi(); }}>
      <h3>${t('Dato nuovo')}</h3>
      <div class="griglia">
        <div class="campo"><label for="dato-fonte">${t('Fonte')}</label>
          <select id="dato-fonte" @change=${(e: Event) => a.campoDato('fonte', valore(e))}>
            <option value="" ?selected=${!d.fonte}>${t('Scegli…')}</option>
            ${(catalogo?.fonti ?? []).map((f) => html`<option value=${f.codice} ?selected=${f.codice === d.fonte}>${t('Scope {n}', { n: String(f.scope) })} · ${f.etichetta}</option>`)}
          </select></div>
        <div class="campo"><label for="dato-quantita">${t('Quantità')}${fonte(d.fonte) ? ` (${fonte(d.fonte)!.unita})` : ''}</label>
          <input id="dato-quantita" inputmode="decimal" .value=${d.quantita} @input=${(e: Event) => a.campoDato('quantita', valore(e))} /></div>
        <div class="campo"><label for="dato-mese">${t('Mese')}</label>
          <select id="dato-mese" @change=${(e: Event) => a.campoDato('mese', valore(e))}>
            <option value="" ?selected=${!d.mese}>${t('Anno intero')}</option>
            ${MESI.map((m, i) => html`<option value=${i + 1} ?selected=${String(i + 1) === d.mese}>${traduci(m)}</option>`)}
          </select></div>
        <div class="campo"><label for="dato-struttura">${t('Struttura')}</label>
          <select id="dato-struttura" @change=${(e: Event) => a.campoDato('struttura', valore(e))}>
            <option value="" ?selected=${!d.struttura}>${t('Nessuna')}</option>
            ${nodi.map((n) => html`<option value=${n.id} ?selected=${n.id === d.struttura}>${n.posizione} ${n.titolo ?? n.codice}</option>`)}
          </select></div>
      </div>
      <div class="campo"><label for="dato-nota">${t('Nota')}</label><input id="dato-nota" .value=${d.nota} @input=${(e: Event) => a.campoDato('nota', valore(e))} /></div>
      <div><button class="pulsante primario" ?disabled=${s.comando.pending.get()}>${t('Aggiungi')}</button></div>
    </form>` : nothing}
  </section>`;
};

const MISURE: { valore: MisuraDaRiportare; etichetta: () => string }[] = [
  { valore: 'totale', etichetta: () => t('Totale') },
  { valore: 'scope1', etichetta: () => t('Scope {n}', { n: '1' }) },
  { valore: 'scope2', etichetta: () => t('Scope {n}', { n: '2' }) },
  { valore: 'scope3', etichetta: () => t('Scope {n}', { n: '3' }) },
];

const riporto = ({ s }: Ctx, a: Actions) => {
  const r = s.riporto.get();
  const indicatori = s.esercizio.data.get()?.indicatori ?? [];
  return html`<section class="carta riporto"><h2>${t('Riporta nel piano')}</h2>
    <p class="nota">${t('Il totale scelto diventa il consuntivo di un indicatore annuale, in t CO2e.')}</p>
    ${indicatori.length ? html`<div class="griglia">
      <div class="campo"><label for="riporto-indicatore">${t('Indicatore')}</label>
        <select id="riporto-indicatore" @change=${(e: Event) => a.campoRiporto('indicatore', valore(e))}>
          <option value="" ?selected=${!r.indicatore}>${t('Scegli…')}</option>
          ${indicatori.map((i) => html`<option value=${i.id} ?selected=${i.id === r.indicatore}>${i.codice} · ${i.nome}</option>`)}
        </select></div>
      <div class="campo"><label for="riporto-misura">${t('Che cosa')}</label>
        <select id="riporto-misura" @change=${(e: Event) => a.campoRiporto('misura', valore(e))}>
          ${MISURE.map((m) => html`<option value=${m.valore} ?selected=${m.valore === r.misura}>${m.etichetta()}</option>`)}
        </select></div>
      <div class="campo"><label for="riporto-motivazione">${t('Motivazione (se fuori target)')}</label>
        <input id="riporto-motivazione" .value=${r.motivazione} @input=${(e: Event) => a.campoRiporto('motivazione', valore(e))} /></div>
    </div>
    <div class="comandi"><button class="pulsante primario" ?disabled=${s.riportoInCorso.pending.get() || !r.indicatore} @click=${() => a.riporta()}>${t('Riporta')}</button></div>
    ${s.esito.get() ? html`<p class="avviso ok" role="status">${t('Consuntivo scritto: {n} t CO2e', { n: s.esito.get()! })}</p>` : nothing}`
    : html`<p class="vuoto">${t('Nessun indicatore annuale aperto in questo esercizio.')}</p>`}
  </section>`;
};

export default (c: Ctx, a: Actions) => {
  const { s } = c;
  const inv = s.esercizio.data.get()?.inventario;
  const errore = s.lettura.error.get() ?? s.esercizio.error.get() ?? s.comando.error.get() ?? s.riportoInCorso.error.get();
  return html`
    <div class="pagina">
      <div class="intestazione"><h1>${t('Inventario delle emissioni')}</h1>
        ${s.esercizi.get().length ? html`<div class="campo esercizio"><label for="emissioni-esercizio">${t('Esercizio')}</label>
          <select id="emissioni-esercizio" @change=${(e: Event) => a.scegliEsercizio(valore(e))}>
            ${s.esercizi.get().map((e) => html`<option value=${e.id} ?selected=${e.id === s.scelto.get()}>${e.anno}</option>`)}
          </select></div>` : nothing}
      </div>
      ${errore ? html`<p class="avviso errore" role="alert">${messaggio(errore)}</p>` : nothing}
      ${s.avviso.get() ? html`<p class="avviso errore" role="alert">${s.avviso.get()}</p>` : nothing}
      ${s.esercizio.pending.get() && !inv ? html`<p class="nota">${t('Carico…')}</p>` : nothing}
      ${inv ? html`
        ${testata(c, a, inv)}
        ${inv.dati.length ? totali(inv) : nothing}
        ${dati(c, a, inv, s.catalogo.get())}
        ${inv.puoi.riportare ? riporto(c, a) : nothing}` : nothing}
    </div>`;
};
