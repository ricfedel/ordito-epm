// registro-rischi.view.ts
import { html, nothing, t } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import type { MappaDeiRischi, MatriceDeiRischi } from '@gen/api';
import { etichettaDelLivello, righeDellaMappa, scelteDellaScala, tonoDelLivello } from '../rischi.model';
import type { Ctx, Actions, NuovoInBozza } from './registro-rischi';

const valore = (e: Event) => (e.target as HTMLInputElement).value;

const mappa = ({ s }: Ctx, a: Actions, m: MatriceDeiRischi, mp: MappaDeiRischi) => {
  const attuali = s.vista.get() === 'attuali';
  return html`<section class="carta mappa">
    <div class="intestazione"><h2>${t('Mappa dei rischi aperti')}</h2>
      <div class="comandi" role="group" aria-label=${t('Valutazione')}>
        <button class=${`pulsante${attuali ? ' primario' : ''}`} aria-pressed=${attuali ? 'true' : 'false'} @click=${() => a.vista('attuali')}>${t('Attuale')}</button>
        <button class=${`pulsante${attuali ? '' : ' primario'}`} aria-pressed=${attuali ? 'false' : 'true'} @click=${() => a.vista('inerenti')}>${t('Inerente')}</button>
      </div></div>
    <div class="griglia-mappa">
      <table class="matrice">
        <caption class="nota">${t('Probabilità in verticale, impatto in orizzontale')}</caption>
        <thead><tr><td></td>${m.impatto.map((i) => html`<th scope="col">${i.etichetta}</th>`)}</tr></thead>
        <tbody>${righeDellaMappa(mp.celle).map((riga) => html`<tr>
          <th scope="row">${m.probabilita[riga[0]!.probabilita - 1]?.etichetta}</th>
          ${riga.map((c) => {
            const n = attuali ? c.attuali : c.inerenti;
            return html`<td class=${`cella ${tonoDelLivello(m, c.livello)}${n ? ' piena' : ''}`}
              aria-label=${`${m.probabilita[c.probabilita - 1]?.etichetta} × ${m.impatto[c.impatto - 1]?.etichetta}: ${n}`}>${n || ''}</td>`;
          })}</tr>`)}</tbody>
      </table>
      <ul class="livelli">${mp.livelli.map((l) => html`<li>
        <span class=${`stato ${tonoDelLivello(m, l.livello)}`}>${etichettaDelLivello(m, l.livello)}</span> ${attuali ? l.attuali : l.inerenti}</li>`)}
        <li class="nota">${t('Aperti')}: ${mp.aperti} · ${t('Chiusi')}: ${mp.chiusi}${mp.misureScadute ? html` · <strong>${t('Misure scadute')}: ${mp.misureScadute}</strong>` : nothing}</li>
      </ul>
    </div>
  </section>`;
};

const nuovo = ({ s }: Ctx, a: Actions, m: MatriceDeiRischi) => {
  const n = s.nuovo.get();
  const nodi = s.esercizio.data.get()?.nodi ?? [];
  const campo = (id: string, etichetta: string, chiave: keyof NuovoInBozza, scelte: { valore: string | number; etichetta: string }[], facoltativo = false) => html`
    <div class="campo"><label for=${id}>${etichetta}</label>
      <select id=${id} @change=${(e: Event) => a.scrivi(chiave, valore(e))}>
        <option value="" ?selected=${!n[chiave]}>${facoltativo ? t('Nessuna') : t('Scegli…')}</option>
        ${scelte.map((x) => html`<option value=${x.valore} ?selected=${String(x.valore) === n[chiave]}>${x.etichetta}</option>`)}
      </select></div>`;
  const pronto = n.nodo && n.titolo.trim() && n.probabilita && n.impatto;
  return html`<form class="carta nuovo" @submit=${(e: SubmitEvent) => { e.preventDefault(); void a.crea(); }}>
    <h2>${t('Nuovo rischio')}</h2>
    ${campo('rischio-nodo', t('Nodo'), 'nodo', nodi.map((x) => ({ valore: x.id, etichetta: `${x.posizione} ${x.titolo ?? x.codice}` })))}
    <div class="campo"><label for="rischio-titolo">${t('Titolo')}</label>
      <input id="rischio-titolo" .value=${n.titolo} @input=${(e: Event) => a.scrivi('titolo', valore(e))} /></div>
    ${m.categorie?.length ? campo('rischio-categoria', t('Categoria'), 'categoria', m.categorie.map((c) => ({ valore: c.codice, etichetta: c.etichetta })), true) : nothing}
    <div class="due">
      ${campo('rischio-probabilita', t('Probabilità'), 'probabilita', scelteDellaScala(m.probabilita))}
      ${campo('rischio-impatto', t('Impatto'), 'impatto', scelteDellaScala(m.impatto))}
    </div>
    ${s.persone.get().length ? campo('rischio-responsabile', t('Responsabile'), 'responsabile', s.persone.get().map((p) => ({ valore: p.id, etichetta: p.nome })), true) : nothing}
    ${s.creazione.error.get() ? html`<p class="avviso errore" role="alert">${messaggio(s.creazione.error.get())}</p>` : nothing}
    <div><button class="pulsante primario" ?disabled=${!pronto || s.creazione.pending.get()}>${t('Crea')}</button></div>
  </form>`;
};

export default (c: Ctx, a: Actions) => {
  const { s } = c;
  const m = s.matrice.get();
  const dati = s.esercizio.data.get();
  const errore = s.lettura.error.get() ?? s.esercizio.error.get();
  return html`
    <div class="pagina">
      <div class="intestazione"><h1>${t('Registro dei rischi')}</h1>
        ${s.esercizi.get().length ? html`<div class="campo esercizio"><label for="rischi-esercizio">${t('Esercizio')}</label>
          <select id="rischi-esercizio" @change=${(e: Event) => a.scegliEsercizio(valore(e))}>
            ${s.esercizi.get().map((e) => html`<option value=${e.id} ?selected=${e.id === s.scelto.get()}>${e.anno}</option>`)}
          </select></div>` : nothing}
      </div>
      ${errore ? html`<p class="avviso errore" role="alert">${messaggio(errore)}</p>` : nothing}
      ${s.esercizio.pending.get() && !dati ? html`<p class="nota">${t('Carico…')}</p>` : nothing}
      ${m && dati?.mappa ? mappa(c, a, m, dati.mappa) : nothing}
      ${dati?.rischi.length ? html`
        <table class="tabella">
          <thead><tr><th scope="col">${t('Codice')}</th><th scope="col">${t('Rischio')}</th><th scope="col">${t('Nodo')}</th>
            <th scope="col">${t('Inerente')}</th><th scope="col">${t('Attuale')}</th><th scope="col">${t('Responsabile')}</th>
            <th scope="col">${t('Misure')}</th><th scope="col">${t('Stato')}</th></tr></thead>
          <tbody>${dati.rischi.map((r) => {
            const attuale = r.residuo ?? r.inerente;
            return html`<tr class=${r.stato === 'chiuso' ? 'chiuso' : ''}>
              <td class="codice" data-etichetta=${t('Codice')}><a href=${`/rischi/${r.id}`}>${r.codice}</a></td>
              <td data-etichetta=${t('Rischio')}>${r.titolo}${r.categoria ? html`<small>${m?.categorie?.find((x) => x.codice === r.categoria)?.etichetta ?? r.categoria}</small>` : nothing}</td>
              <td data-etichetta=${t('Nodo')}><span class="posizione">${r.nodo.posizione}</span> ${r.nodo.titolo ?? r.nodo.codice}</td>
              <td data-etichetta=${t('Inerente')}><span class=${`stato ${tonoDelLivello(m, r.inerente.livello)}`}>${etichettaDelLivello(m, r.inerente.livello)} ${r.inerente.punteggio}</span></td>
              <td data-etichetta=${t('Attuale')}><span class=${`stato ${tonoDelLivello(m, attuale.livello)}`}>${etichettaDelLivello(m, attuale.livello)} ${attuale.punteggio}</span></td>
              <td data-etichetta=${t('Responsabile')}>${r.responsabile?.nome ?? '—'}</td>
              <td data-etichetta=${t('Misure')}>${r.misureAperte}${r.misureScadute ? html` <span class="stato male">${t('{n} scadute', { n: String(r.misureScadute) })}</span>` : nothing}</td>
              <td data-etichetta=${t('Stato')}>${r.stato === 'chiuso' ? t('Chiuso') : t('Aperto')}</td>
            </tr>`;
          })}</tbody>
        </table>` : dati ? html`<p class="vuoto">${t('Nessun rischio in questo esercizio.')}</p>` : nothing}
      ${m && s.puoCreare.get() && dati ? nuovo(c, a, m) : nothing}
    </div>`;
};
