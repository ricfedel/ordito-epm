// proposta-variazione.view.ts
import { html, nothing, t, traduci } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import modello from 'ordito-dati-ui/stores/modello';
import type { TipoDiProposta } from '@gen/api';
import { ANDAMENTI, PERIODICITA } from '../piano.model';
import { indicatoriScelti, nodiScelti, TIPI, type Bozza } from '../variazioni.model';
import type { Ctx, Actions } from './proposta-variazione';

type Scelta = { valore: string; etichetta: string };

export default ({ s, p }: Ctx, a: Actions) => {
  const b = s.bozza.get();
  const c = p.contesto.get();
  const id = (campo: string) => `proposta-${campo}`;
  const scegli = (campo: keyof Bozza, etichetta: string, scelte: readonly Scelta[], vuota?: string) => html`
    <div class="campo"><label for=${id(campo)}>${etichetta}</label>
      <select id=${id(campo)} @change=${(e: Event) => a.cambia(campo, (e.target as HTMLSelectElement).value)}>
        ${vuota !== undefined ? html`<option value="" ?selected=${!b[campo]}>${vuota}</option>` : html`<option value="" ?selected=${!b[campo]}>${t('Scegli…')}</option>`}
        ${scelte.map((x) => html`<option value=${x.valore} ?selected=${b[campo] === x.valore}>${x.etichetta}</option>`)}
      </select></div>`;
  const scrivi = (campo: keyof Bozza, etichetta: string, numero = false) => html`
    <div class="campo"><label for=${id(campo)}>${etichetta}</label>
      <input id=${id(campo)} inputmode=${numero ? 'decimal' : 'text'} .value=${b[campo]}
        @input=${(e: Event) => a.cambia(campo, (e.target as HTMLInputElement).value)} /></div>`;
  const nodi = nodiScelti(c);
  const indicatori = indicatoriScelti(c);
  const collezioni = (p.tipo.get()?.scala ?? []).map((x) => ({ valore: x.collezione, etichetta: modello.s.collezioni.get().get(x.collezione)?.etichetta ?? x.collezione }));
  const campi: Record<TipoDiProposta, unknown> = {
    elemento: html`${scegli('nodo', t('Nodo'), nodi.filter((n) => c.nodi.some((x) => x.id === n.valore)))}${scrivi('titolo', t('Titolo nuovo'))}`,
    nodo_nuovo: html`${scegli('nodo', t('Sotto'), nodi, t('In radice'))}${scegli('collezione', t('Che cosa'), collezioni)}${scrivi('titolo', t('Titolo'))}`,
    nodo_chiuso: scegli('nodo', t('Nodo'), nodi.filter((n) => c.nodi.some((x) => x.id === n.valore))),
    indicatore_nuovo: html`${scegli('nodo', t('Nodo'), nodi)}${scrivi('nome', t('Nome'))}
      ${scegli('andamento', t('Andamento'), ANDAMENTI.map((x) => ({ valore: x.valore, etichetta: traduci(x.etichetta) })))}
      ${scegli('periodicita', t('Periodicità'), PERIODICITA.map((x) => ({ valore: x.valore, etichetta: traduci(x.etichetta) })))}${scrivi('numero', t('Peso'), true)}`,
    indicatore_modifica: html`${scegli('indicatore', t('Indicatore'), indicatori.filter((i) => c.indicatori.some((x) => x.id === i.valore)))}
      ${scrivi('nome', t('Nome nuovo'))}${scrivi('numero', t('Peso nuovo'), true)}`,
    indicatore_chiuso: scegli('indicatore', t('Indicatore'), indicatori.filter((i) => c.indicatori.some((x) => x.id === i.valore))),
    target: html`${scegli('indicatore', t('Indicatore'), indicatori)}${scrivi('periodo', t('Periodo'), true)}${scrivi('numero', t('Target'), true)}`,
    peso_nodo: html`${scegli('nodo', t('Nodo'), nodi.filter((n) => c.nodi.some((x) => x.id === n.valore)))}${scrivi('numero', t('Peso'), true)}`,
  };
  return html`<finestra-modale .aperta=${p.aperta.get()} titolo=${t('Proposta nuova')} @chiusa=${() => a.chiudi()}
    .contenuto=${html`
      <form class="proposta-variazione" @submit=${(e: SubmitEvent) => { e.preventDefault(); e.stopPropagation(); void a.salva(); }}>
        ${scegli('tipo', t('Che cosa cambia'), (Object.keys(TIPI) as TipoDiProposta[]).map((k) => ({ valore: k, etichetta: traduci(TIPI[k]) })))}
        ${campi[b.tipo]}
        ${s.salvataggio.error.get() ? html`<p class="avviso errore" role="alert">${messaggio(s.salvataggio.error.get())}</p>` : nothing}
      </form>`}
    .azioni=${html`
      <button class="pulsante" @click=${() => a.chiudi()}>${t('Annulla')}</button>
      <button class="pulsante primario salva" ?disabled=${s.salvataggio.pending.get()} @click=${() => a.salva()}>${t('Proponi')}</button>`}
  ></finestra-modale>`;
};
