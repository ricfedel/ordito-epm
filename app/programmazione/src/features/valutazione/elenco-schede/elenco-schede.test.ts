// elenco-schede.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount } from 'nucleo/test';
import { elementiApi, valutazioneApi, type SchedaInElenco } from '@gen/api';
import ElencoSchede from './elenco-schede';

vi.mock('@gen/api');

const scheda: SchedaInElenco = {
  id: 's1', modello: 'dirigenti', etichetta: 'Scheda dei dirigenti', esercizio: 'e27',
  persona: { id: 'p1', nome: 'Rossi Mario' }, valutatore: { id: 'p2', nome: 'Neri Anna' }, stato: 'valutata', punteggio: 87.5,
};

describe('elenco-schede', () => {
  it('le schede dell\'esercizio più recente, con stato e punteggio', async () => {
    vi.mocked(valutazioneApi.valutazioneModelli).mockResolvedValue([]);
    vi.mocked(elementiApi.elenco).mockResolvedValue({ righe: [{ id: 'e27', dati: { anno: 2027 } }, { id: 'e26', dati: { anno: 2026 } }] } as never);
    vi.mocked(valutazioneApi.valutazioneSchede).mockResolvedValue([scheda]);
    const el = await mount(ElencoSchede, {});
    expect(valutazioneApi.valutazioneSchede).toHaveBeenCalledWith({ esercizio: 'e27' }, expect.anything());
    const celle = [...el.querySelectorAll('tbody td')].map((td) => td.textContent!.trim());
    expect(celle.slice(0, 5)).toEqual(['Rossi Mario', 'Neri Anna', 'Scheda dei dirigenti', 'Valutata', '87,5']);
    expect(el.querySelector('a.pulsante')!.getAttribute('href')).toBe('/valutazione/s1');
    expect(el.querySelector('form.nuova')).toBeNull();
  });
});
