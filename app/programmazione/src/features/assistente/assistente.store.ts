// assistente.store.ts — l'assistente come lo vede chi è entrato (R11): se è acceso, con quale modello, se lo può usare.
// Si legge una volta; le pagine mostrano i comandi «Proponi» solo se `puoi`.

import { store, task, computed, linguaInterfaccia } from 'nucleo';
import { assistenteApi } from '@gen/api';

const assistente = store('assistente', {
  state: () => {
    const lettura = task((_: void, abort) => assistenteApi.assistenteStato({}, { signal: abort }));
    return {
      lettura,
      puoi: computed(() => lettura.data.get()?.puoi ?? false),
      modello: computed(() => lettura.data.get()?.modello ?? null),
    };
  },
  actions: {
    /** Lo stato, letto se non c'è ancora. */
    async pronto({ s }) {
      if (s.lettura.data.get() || s.lettura.pending.get()) return;
      await s.lettura.run();
    },
  },
});

/** La lingua in cui l'assistente risponde: quella dell'interfaccia. */
export const linguaDellAssistente = (): string => linguaInterfaccia.get();

export default assistente;
