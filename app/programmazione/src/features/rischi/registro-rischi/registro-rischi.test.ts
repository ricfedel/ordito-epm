// registro-rischi.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount } from 'nucleo/test';
import { elementiApi, rischiApi, type MatriceDeiRischi, type RischioInElenco } from '@gen/api';
import RegistroRischi from './registro-rischi';

vi.mock('@gen/api');

const matrice: MatriceDeiRischi = {
  probabilita: [{ etichetta: 'Rara' }, { etichetta: 'Probabile' }], impatto: [{ etichetta: 'Lieve' }, { etichetta: 'Grave' }],
  soglie: [{ nome: 'basso', etichetta: 'Basso', da: 1 }, { nome: 'alto', etichetta: 'Alto', da: 3 }], categorie: [{ codice: 'OPE', etichetta: 'Operativo' }],
};
const rischio: RischioInElenco = {
  id: 'r1', codice: 'R-001', esercizio: 'e27', titolo: 'Ritardi nei pagamenti', categoria: 'OPE', stato: 'aperto',
  nodo: { id: 'n1', albero: 'a1', codice: '0002', posizione: '001.001', titolo: 'Sportello unico' },
  inerente: { probabilita: 2, impatto: 2, punteggio: 4, livello: 'alto' }, residuo: { probabilita: 1, impatto: 2, punteggio: 2, livello: 'basso' },
  responsabile: { id: 'p1', nome: 'Neri Anna' }, misureAperte: 1, misureScadute: 1,
};

describe('registro-rischi', () => {
  it('chi legge solo i suoi: l\'elenco coi livelli, senza mappa né rischio nuovo', async () => {
    vi.mocked(rischiApi.rischiMatrice).mockResolvedValue(matrice);
    vi.mocked(elementiApi.elenco).mockResolvedValue({ righe: [{ id: 'e27', dati: { anno: 2027 } }] } as never);
    vi.mocked(rischiApi.rischiElenco).mockResolvedValue([rischio]);
    const el = await mount(RegistroRischi, {});
    expect(rischiApi.rischiElenco).toHaveBeenCalledWith({ esercizio: 'e27' }, expect.anything());
    expect(rischiApi.rischiMappa).not.toHaveBeenCalled();
    const celle = [...el.querySelectorAll('tbody td')].map((td) => td.textContent!.replace(/\s+/g, ' ').trim());
    expect(celle).toEqual(['R-001', 'Ritardi nei pagamentiOperativo', '001.001 Sportello unico', 'Alto 4', 'Basso 2', 'Neri Anna', '1 1 scadute', 'Aperto']);
    expect(el.querySelector('.mappa')).toBeNull();
    expect(el.querySelector('form.nuovo')).toBeNull();
  });
});
