// variazioni.model.test.ts
import { describe, it, expect } from 'vitest';
import type { CambioDelNodo, IndicatoreDelPiano, NodoAlbero } from '@gen/api';
import { bozzaVuota, descrivi, descriviCambio, valoreDelCambio, indicatoriScelti, leggibile, nodiScelti, nomeCampo, proposta, type Contesto } from './variazioni.model';

const nodo = (id: string, posizione: string, titolo: string, chiuso = false): NodoAlbero => ({
  id, padre: null, elemento: `e-${id}`, collezione: 'operativi', titolo, codice: id, posizione, profondita: 0, ordine: 1, chiusoIl: chiuso ? '2027-01-01T00:00:00Z' : null,
});
const indicatore = { id: 'i1', nodo: 'n1', codice: 'I1', nome: 'Tempi medi', chiuso: false } as IndicatoreDelPiano;
const contesto: Contesto = {
  nodi: [nodo('n1', '001', 'Tempi brevi'), nodo('n2', '002', 'Vecchio', true)],
  indicatori: [indicatore],
  proposte: [
    { id: 'p1', ordine: 1, proposta: { tipo: 'nodo_nuovo', collezione: 'operativi', padre: 'n1', dati: { titolo: 'Servizi online' } } },
    { id: 'p2', ordine: 2, proposta: { tipo: 'indicatore_nuovo', bersaglio: 'p1', indicatore: { nome: 'Pratiche online', andamento: 'crescente', periodicita: 'annuale' } } },
  ],
};

describe('variazioni.model', () => {
  it('descrive le proposte coi nomi dell\'albero, anche di ciò che nasce nella variazione', () => {
    expect(descrivi(contesto, contesto.proposte[0]!.proposta)).toBe('Nodo nuovo «Servizi online» sotto 001 Tempi brevi');
    expect(descrivi(contesto, contesto.proposte[1]!.proposta)).toBe('Indicatore nuovo «Pratiche online» su «Servizi online» (nuovo)');
    expect(descrivi(contesto, { tipo: 'target', bersaglio: 'i1', periodo: 1, target: 25 })).toBe('001 Tempi brevi · I1 Tempi medi, periodo 1: target 25');
    expect(descrivi(contesto, { tipo: 'elemento', bersaglio: 'e-n1', dati: { titolo: 'Più brevi' } })).toBe('001 Tempi brevi: titolo «Più brevi»');
  });

  it('le scelte: i nodi aperti e quelli che nascono', () => {
    expect(nodiScelti(contesto).map((n) => n.valore)).toEqual(['n1', 'p1']);
    expect(indicatoriScelti(contesto).map((i) => i.valore)).toEqual(['i1', 'p2']);
  });

  it('la bozza diventa la proposta del contratto', () => {
    const elementoDi = (id: string) => contesto.nodi.find((n) => n.id === id)?.elemento;
    const titolo = () => 'titolo';
    expect(proposta({ ...bozzaVuota(), tipo: 'elemento', nodo: 'n1', titolo: ' Nuovo ' }, elementoDi, titolo)).toEqual({ tipo: 'elemento', bersaglio: 'e-n1', dati: { titolo: 'Nuovo' } });
    expect(proposta({ ...bozzaVuota(), tipo: 'target', indicatore: 'i1', periodo: '2', numero: '12,5' }, elementoDi, titolo)).toEqual({ tipo: 'target', bersaglio: 'i1', periodo: 2, target: 12.5 });
    expect(proposta({ ...bozzaVuota(), tipo: 'nodo_nuovo', collezione: 'azioni', titolo: 'Sportello' }, elementoDi, titolo))
      .toEqual({ tipo: 'nodo_nuovo', collezione: 'azioni', padre: null, dati: { titolo: 'Sportello' } });
    expect(proposta({ ...bozzaVuota(), tipo: 'indicatore_modifica', indicatore: 'i1', numero: '2' }, elementoDi, titolo)).toEqual({ tipo: 'indicatore_modifica', bersaglio: 'i1', modifica: { peso: 2 } });
  });

  it('i campi e i valori del confronto', () => {
    expect(nomeCampo({ campo: 'target', periodo: 2, prima: 1, dopo: 2 })).toBe('Target (periodo 2)');
    expect([leggibile(null), leggibile(true), leggibile(34.5), leggibile('x')]).toEqual(['—', 'sì', '34,5', 'x']);
  });

  it('i cambi della storia di un nodo', () => {
    const c = (x: Partial<CambioDelNodo>): CambioDelNodo =>
      ({ parte: 'nodo', indicatore: null, codice: null, nome: null, campo: 'padre', periodo: null, prima: null, dopo: null, ...x });
    const etichetta = (campo: string) => (campo === 'titolo' ? 'Titolo dell\'obiettivo' : undefined);
    expect(descriviCambio(c({}), etichetta)).toEqual({ di: 'Nodo', campo: 'Padre', nato: false });
    expect(descriviCambio(c({ parte: 'elemento', campo: 'titolo' }), etichetta)).toEqual({ di: 'Elemento', campo: 'Titolo dell\'obiettivo', nato: false });
    expect(descriviCambio(c({ parte: 'elemento', campo: '_stato' }), etichetta).campo).toBe('Stato');
    expect(descriviCambio(c({ parte: 'valore', codice: 'I1', nome: 'Tempi medi', campo: 'target', periodo: 2 }), etichetta))
      .toEqual({ di: 'I1 · Tempi medi (periodo 2)', campo: 'Target', nato: false });
    expect(descriviCambio(c({ parte: 'indicatore', nome: 'Tempi medi', campo: 'nato', dopo: 'Tempi medi' }), etichetta)).toEqual({ di: 'Tempi medi', campo: '', nato: true });
    expect(valoreDelCambio(c({ parte: 'valore', campo: 'stato' }), 'in_lavorazione')).toBe('In lavorazione');
    expect(valoreDelCambio(c({ parte: 'valore', campo: 'target' }), 25)).toBe('25');
  });
});
