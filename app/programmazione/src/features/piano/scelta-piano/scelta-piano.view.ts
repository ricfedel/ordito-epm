// scelta-piano.view.ts
import { html, bind, nothing } from 'nucleo';
import { messaggio } from 'ordito-base-ui/condivisi/messaggio';
import type { Ctx, Actions } from './scelta-piano';

export default ({ s }: Ctx, a: Actions) => {
  const f = s.form.fields;
  const anno = (id: string) => s.esercizi.get().find((e) => e.id === id)?.anno ?? '?';
  const tipo = (nome: string) => s.tipi.get().find((t) => t.nome === nome)?.etichetta ?? nome;
  return html`
    <div class="pagina">
      <div class="intestazione"><h1>Piani</h1></div>
      ${s.lettura.error.get() ? html`<p class="avviso errore" role="alert">${messaggio(s.lettura.error.get())}
        <button class="pulsante" @click=${() => a.carica()}>Riprova</button></p>` : nothing}
      ${s.lettura.pending.get() && !s.alberi.get().length ? html`<p class="nota">Carico…</p>` : nothing}
      ${s.alberi.get().length ? html`
        <table class="tabella">
          <thead><tr><th scope="col">Esercizio</th><th scope="col">Albero</th><th scope="col">Nodi</th><th scope="col">Apri</th></tr></thead>
          <tbody>${s.alberi.get().map((al) => html`<tr>
            <td data-etichetta="Esercizio">${anno(al.esercizio)}</td>
            <td data-etichetta="Albero">${tipo(al.tipo)}</td>
            <td data-etichetta="Nodi">${al.nodi}</td>
            <td class="apri"><a class="pulsante" href=${`/piano/${al.id}`}>Programmazione</a>
              <a class="pulsante" href=${`/piano/${al.id}/consuntivi`}>Consuntivazione</a></td>
          </tr>`)}</tbody>
        </table>` : s.lettura.data.get() ? html`<p class="vuoto">Nessun albero: creane uno qui sotto.</p>` : nothing}
      <form class="carta nuovo" @submit=${(e: SubmitEvent) => { e.preventDefault(); void a.crea(); }}>
        <h2>Nuovo albero</h2>
        <div class="campo"><label for="nuovo-tipo">Tipo</label>
          <select id="nuovo-tipo" name="tipo" ${bind(f.tipo)}>
            <option value="">Scegli…</option>
            ${s.tipi.get().map((t) => html`<option value=${t.nome}>${t.etichetta}</option>`)}
          </select><small class="errore-campo">${f.tipo.error.get() ?? ''}</small></div>
        <div class="campo"><label for="nuovo-esercizio">Esercizio</label>
          <select id="nuovo-esercizio" name="esercizio" ${bind(f.esercizio)}>
            <option value="">Scegli…</option>
            ${s.esercizi.get().map((e) => html`<option value=${e.id}>${e.anno}</option>`)}
          </select><small class="errore-campo">${f.esercizio.error.get() ?? ''}</small></div>
        ${s.form.error.get() ? html`<p class="avviso errore" role="alert">${messaggio(s.form.error.get())}</p>` : nothing}
        <div><button class="pulsante primario" ?disabled=${s.form.submitting.get()}>Crea</button></div>
      </form>
    </div>`;
};
