// piano.model.test.ts
import { describe, it, expect } from 'vitest';
import type { NodoAlbero, TipoAlbero } from '@gen/api';
import { ammesseSotto, daTesto, numero } from './piano.model';

const t = (collezione: string, gradino: number) => ({ collezione, gradino, titolo: 'titolo', riporta: [], indicatori: false, validazione: false });
const tipo: TipoAlbero = { nome: 'piano', etichetta: 'Piano', scala: [t('strategici', 1), t('operativi', 2), t('azioni', 3)] };
const sotto = (collezione: string): NodoAlbero => ({ id: 'n', padre: null, elemento: 'e', collezione, titolo: null, codice: 'c', posizione: '001', profondita: 0, ordine: 1, chiusoIl: null });

describe('piano.model', () => {
  it('sotto un nodo: prima il gradino subito sotto, lo stesso gradino per ultimo, mai uno più alto', () => {
    expect(ammesseSotto(tipo, null).map((x) => x.collezione)).toEqual(['strategici', 'operativi', 'azioni']);
    expect(ammesseSotto(tipo, sotto('operativi')).map((x) => x.collezione)).toEqual(['azioni', 'operativi']);
  });

  it('i numeri all\'italiana, nei due versi', () => {
    expect([numero(12345.5, 1), numero(null), daTesto(' 24,5 '), daTesto(''), daTesto('x')]).toEqual(['12.345,5', '', 24.5, null, null]);
  });
});
