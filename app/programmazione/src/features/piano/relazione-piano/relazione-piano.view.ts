// relazione-piano.view.ts
import { html, bind, nothing, cssVars, t } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import type { RaggiungimentoDiUnaVoce } from '@gen/api';
import { numero } from '../piano.model';
import type { Ctx, Actions, Bersaglio } from './relazione-piano';

const percento = (x: number | null | undefined) => (x === null || x === undefined ? '—' : `${numero(x, 1)}%`);

const raggiungimento = (a: Actions, r: RaggiungimentoDiUnaVoce | undefined, b: Bersaglio, fermo: boolean) => {
  const f = r?.forzatura;
  return html`<div class="raggiungimento">
    <span class="effettivo">${percento(r?.effettivo)}</span>
    ${f?.stato === 'validata' ? html`<span class="nota">${t('calcolato')} ${percento(r?.calcolato)} · ${t('forzato:')} ${f.motivo}</span>` : nothing}
    ${f?.stato === 'proposta' ? html`<span class="stato colorato">${t('Forzatura proposta:')} ${percento(f.raggiungimento)}</span><span class="nota">${f.motivo}</span>
      <span class="comandi-riga"><button class="pulsante" ?disabled=${fermo} @click=${() => a.valida(f)}>${t('Valida')}</button>
      <button class="pulsante pericolo" ?disabled=${fermo} @click=${() => a.apriRespingi(f)}>${t('Respingi')}</button></span>`
      : html`<button class="pulsante leggero" ?disabled=${fermo} aria-label=${`${t('Forza')} ${b.nome}`} @click=${() => a.apriForzatura(b)}>${t('Forza')}</button>`}
  </div>`;
};

export default ({ s, p }: Ctx, a: Actions) => {
  const rel = s.relazione.get();
  const fermo = s.comando.pending.get();
  const errore = s.lettura.error.get() ?? s.comando.error.get() ?? s.bozza.error.get();
  const bozza = s.bozza.data.get();
  const forzando = s.forzando.get();
  return html`
    <div class="pagina">
      <div class="intestazione"><h1>${t('Relazione')}</h1>
        <div class="comandi"><a class="pulsante" href=${`/piano/${p.albero.get()}`}>${t('Programmazione')}</a>
          <a class="pulsante" href=${`/piano/${p.albero.get()}/consuntivi`}>${t('Consuntivazione')}</a>
          ${s.puoAssistente.get() ? html`<button class="pulsante" ?disabled=${s.bozza.pending.get()} @click=${() => a.suggerisciBozza()}>
            ${s.bozza.pending.get() ? t('Scrivo…') : t('Suggerisci una bozza')}</button>` : nothing}</div></div>
      ${rel ? html`<p class="nota">${t('Il piano alla revisione {revisione}, coi consuntivi di adesso.', { revisione: String(rel.piano.revisione) })}</p>` : nothing}
      ${errore ? html`<p class="avviso errore" role="alert">${messaggio(errore)}</p>` : nothing}
      ${bozza ? html`<section class="carta bozza" aria-live="polite">
        <h2>${t('Bozza della relazione')}</h2>
        <textarea rows="12" aria-label=${t('Bozza della relazione')} .value=${s.testoBozza.get()} @input=${(e: Event) => a.scriviBozza((e.target as HTMLTextAreaElement).value)}></textarea>
        <p class="nota">${t('Proposta del modello {modello}: da verificare e copiare dove serve.', { modello: bozza.modello })}${bozza.troncato ? html` <strong>${t('I dati erano troppi: il modello ne ha visti solo una parte.')}</strong>` : nothing}</p>
      </section>` : nothing}
      ${s.lettura.pending.get() && !rel ? html`<p class="nota">${t('Carico…')}</p>` : nothing}
      ${rel ? html`<ol class="nodi">${rel.piano.nodi.filter((n) => !n.chiuso).map((n) => {
        const nome = `${n.posizione} ${n.titolo ?? n.codice}`;
        const indicatori = rel.piano.indicatori.filter((i) => i.nodo === n.id && !i.chiuso);
        return html`<li class="carta" ${cssVars({ '--rientro': String(n.profondita) })}>
          <div class="testa"><h2><span class="posizione">${n.posizione}</span> ${n.titolo ?? n.codice}</h2>
            ${raggiungimento(a, s.perNodo.get().get(n.id), { nodo: n.id, nome }, fermo)}</div>
          ${indicatori.length ? html`<table class="tabella"><thead><tr><th scope="col">${t('Indicatore')}</th><th scope="col">${t('Periodi')}</th>
            <th scope="col">${t('Raggiungimento')}</th></tr></thead><tbody>${indicatori.map((i) => html`<tr>
              <td data-etichetta=${t('Indicatore')}>${i.codice} · ${i.nome}</td>
              <td data-etichetta=${t('Periodi')}><ul class="periodi">${i.valori.map((v) => html`<li>${v.etichetta}: ${numero(v.consuntivo, i.decimali) || '—'} / ${numero(v.target, i.decimali) || '—'} ${i.unita}</li>`)}</ul></td>
              <td data-etichetta=${t('Raggiungimento')}>${raggiungimento(a, s.perIndicatore.get().get(i.id), { indicatore: i.id, nome: `${i.codice} ${i.nome}` }, fermo)}</td>
            </tr>`)}</tbody></table>` : nothing}
        </li>`;
      })}</ol>` : nothing}
      <finestra-modale .aperta=${forzando !== null} titolo=${t('Forza il raggiungimento')} taglia="piccola" @chiusa=${() => a.chiudiForzatura()}
        .contenuto=${html`<p class="nota">${forzando?.nome ?? ''}</p>
          <div class="campo"><label for="forza-valore">${t('Raggiungimento (da 0 a 100)')}</label><input id="forza-valore" inputmode="decimal" ${bind(s.valore)} /></div>
          <div class="campo"><label for="forza-motivo">${t('Motivo')}</label><textarea id="forza-motivo" rows="3" ${bind(s.motivo)}></textarea></div>`}
        .azioni=${html`<button class="pulsante" @click=${() => a.chiudiForzatura()}>${t('Annulla')}</button>
          <button class="pulsante primario forza" ?disabled=${fermo || !s.valore.get().trim() || !s.motivo.get().trim()} @click=${() => a.forza()}>${t('Proponi')}</button>`}
      ></finestra-modale>
      <finestra-modale .aperta=${s.respingendo.get() !== null} titolo=${t('Respingi la forzatura')} taglia="piccola" @chiusa=${() => a.chiudiRespingi()}
        .contenuto=${html`<div class="campo"><label for="forza-rifiuto">${t('Motivo')}</label><textarea id="forza-rifiuto" rows="3" ${bind(s.rifiuto)}></textarea></div>`}
        .azioni=${html`<button class="pulsante" @click=${() => a.chiudiRespingi()}>${t('Annulla')}</button>
          <button class="pulsante pericolo respingi" ?disabled=${fermo || !s.rifiuto.get().trim()} @click=${() => a.respingi()}>${t('Respingi')}</button>`}
      ></finestra-modale>
    </div>`;
};
