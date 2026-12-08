// scheda-indicatore.form.ts — la definizione di un indicatore, nuovo o da correggere.
import { defineForm } from 'nucleo';
import { schema } from '@gen/forms';

export default defineForm(schema.NuovoIndicatore, {
  transform: { nome: (v) => v.trim(), unita: (v) => v.trim(), codice: (v) => v.trim() },
});
