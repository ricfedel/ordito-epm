// Generato da `nucleo gen`: non modificare a mano. Si rigenera dal contratto OpenAPI.

import { request, fillPath } from 'nucleo/internal';
import type { RequestOptions } from 'nucleo';
import type { components, operations } from './schema';

export type Aggregato = components['schemas']['Aggregato'];
export type AlberoDiEsercizio = components['schemas']['AlberoDiEsercizio'];
export type AlberoLetto = components['schemas']['AlberoLetto'];
export type Ambito = components['schemas']['Ambito'];
export type Andamento = components['schemas']['Andamento'];
export type Apertura = components['schemas']['Apertura'];
export type Aspetto = components['schemas']['Aspetto'];
export type AspettoAzione = components['schemas']['AspettoAzione'];
export type AspettoComando = components['schemas']['AspettoComando'];
export type AspettoDisposizione = components['schemas']['AspettoDisposizione'];
export type AspettoTema = components['schemas']['AspettoTema'];
export type AspettoUtente = components['schemas']['AspettoUtente'];
export type Associazione = components['schemas']['Associazione'];
export type Attraverso = components['schemas']['Attraverso'];
export type AzioneDellaCollezione = components['schemas']['AzioneDellaCollezione'];
export type AzioniPossibili = components['schemas']['AzioniPossibili'];
export type AzioniSulProspetto = components['schemas']['AzioniSulProspetto'];
export type AzioniSulRischio = components['schemas']['AzioniSulRischio'];
export type AzioniSullInventario = components['schemas']['AzioniSullInventario'];
export type Binario = components['schemas']['Binario'];
export type CalcoloIndicatore = components['schemas']['CalcoloIndicatore'];
export type CambioDelNodo = components['schemas']['CambioDelNodo'];
export type CambioNelPiano = components['schemas']['CambioNelPiano'];
export type CambioPassword = components['schemas']['CambioPassword'];
export type Campo = components['schemas']['Campo'];
export type CampoDelPiano = components['schemas']['CampoDelPiano'];
export type CampoTolto = components['schemas']['CampoTolto'];
export type Cartella = components['schemas']['Cartella'];
export type CatalogoDegliStandard = components['schemas']['CatalogoDegliStandard'];
export type CatalogoDelleEmissioni = components['schemas']['CatalogoDelleEmissioni'];
export type CategoriaDiRischio = components['schemas']['CategoriaDiRischio'];
export type CellaDellaMappa = components['schemas']['CellaDellaMappa'];
export type ChiSono = components['schemas']['ChiSono'];
export type CodiceDelSecondoFattore = components['schemas']['CodiceDelSecondoFattore'];
export type CollegamentoRiquadro = components['schemas']['CollegamentoRiquadro'];
export type Collezione = components['schemas']['Collezione'];
export type CollezioneCambiata = components['schemas']['CollezioneCambiata'];
export type CollezioneTolta = components['schemas']['CollezioneTolta'];
export type Colonna = components['schemas']['Colonna'];
export type ColonnaImportata = components['schemas']['ColonnaImportata'];
export type ColonnaRiquadro = components['schemas']['ColonnaRiquadro'];
export type ComandoCruscotto = components['schemas']['ComandoCruscotto'];
export type ConfigurazioneSdi = components['schemas']['ConfigurazioneSdi'];
export type ConfrontoDelPiano = components['schemas']['ConfrontoDelPiano'];
export type Consegna = components['schemas']['Consegna'];
export type ContenutoIniziale = components['schemas']['ContenutoIniziale'];
export type ContestoCruscotto = components['schemas']['ContestoCruscotto'];
export type ContiDelProspetto = components['schemas']['ContiDelProspetto'];
export type ContoPerLivello = components['schemas']['ContoPerLivello'];
export type Copertura = components['schemas']['Copertura'];
export type CorpoDellaTransizione = components['schemas']['CorpoDellaTransizione'];
export type CorrezioneDiStato = components['schemas']['CorrezioneDiStato'];
export type Credenziali = components['schemas']['Credenziali'];
export type Cruscotto = components['schemas']['Cruscotto'];
export type DatiSorgente = components['schemas']['DatiSorgente'];
export type DatiWebhook = components['schemas']['DatiWebhook'];
export type DatoDiAttivita = components['schemas']['DatoDiAttivita'];
export type DomandaAllAssistente = components['schemas']['DomandaAllAssistente'];
export type Duplicati = components['schemas']['Duplicati'];
export type EffettiDelModulo = components['schemas']['EffettiDelModulo'];
export type EffettiModifica = components['schemas']['EffettiModifica'];
export type Elemento = components['schemas']['Elemento'];
export type ElementoAllaRevisione = components['schemas']['ElementoAllaRevisione'];
export type ElementoEliminato = components['schemas']['ElementoEliminato'];
export type ElementoImportato = components['schemas']['ElementoImportato'];
export type ElementoRipristinato = components['schemas']['ElementoRipristinato'];
export type Entrata = components['schemas']['Entrata'];
export type Esecuzione = components['schemas']['Esecuzione'];
export type EsitoElementoImportato = components['schemas']['EsitoElementoImportato'];
export type EsitoImportazione = components['schemas']['EsitoImportazione'];
export type EsitoRicezione = components['schemas']['EsitoRicezione'];
export type EstensioneDellaCollezione = components['schemas']['EstensioneDellaCollezione'];
export type EventoRicevuto = components['schemas']['EventoRicevuto'];
export type FattoreDiEmissione = components['schemas']['FattoreDiEmissione'];
export type FattureImportate = components['schemas']['FattureImportate'];
export type FileDaCaricare = components['schemas']['FileDaCaricare'];
export type FileLetto = components['schemas']['FileLetto'];
export type Flusso = components['schemas']['Flusso'];
export type FonteDellaRisposta = components['schemas']['FonteDellaRisposta'];
export type FonteDiEmissione = components['schemas']['FonteDiEmissione'];
export type FormatoIndicatore = components['schemas']['FormatoIndicatore'];
export type FormatoRiquadro = components['schemas']['FormatoRiquadro'];
export type ForzaturaDelPiano = components['schemas']['ForzaturaDelPiano'];
export type Gruppo = components['schemas']['Gruppo'];
export type Indicatore = components['schemas']['Indicatore'];
export type IndicatoreCollegato = components['schemas']['IndicatoreCollegato'];
export type IndicatoreDelPiano = components['schemas']['IndicatoreDelPiano'];
export type IndicatoreNelConfronto = components['schemas']['IndicatoreNelConfronto'];
export type InventarioDelleEmissioni = components['schemas']['InventarioDelleEmissioni'];
export type InvioSdi = components['schemas']['InvioSdi'];
export type Larghezza = components['schemas']['Larghezza'];
export type LingueDelModello = components['schemas']['LingueDelModello'];
export type Linguetta = components['schemas']['Linguetta'];
export type LivelloDellaScala = components['schemas']['LivelloDellaScala'];
export type MappaDeiRischi = components['schemas']['MappaDeiRischi'];
export type MatriceDeiRischi = components['schemas']['MatriceDeiRischi'];
export type MisuraDaRiportare = components['schemas']['MisuraDaRiportare'];
export type MisuraDelRischio = components['schemas']['MisuraDelRischio'];
export type MisuraDelleEmissioni = components['schemas']['MisuraDelleEmissioni'];
export type MisuraRiquadro = components['schemas']['MisuraRiquadro'];
export type Modello = components['schemas']['Modello'];
export type ModelloDelModulo = components['schemas']['ModelloDelModulo'];
export type ModelloDiScheda = components['schemas']['ModelloDiScheda'];
export type ModificaConfigurazioneSdi = components['schemas']['ModificaConfigurazioneSdi'];
export type ModificaDato = components['schemas']['ModificaDato'];
export type ModificaElemento = components['schemas']['ModificaElemento'];
export type ModificaFile = components['schemas']['ModificaFile'];
export type ModificaIndicatore = components['schemas']['ModificaIndicatore'];
export type ModificaMisura = components['schemas']['ModificaMisura'];
export type ModificaRischio = components['schemas']['ModificaRischio'];
export type ModificaUtente = components['schemas']['ModificaUtente'];
export type ModificaVariazioneDelPiano = components['schemas']['ModificaVariazioneDelPiano'];
export type ModificaVersione = components['schemas']['ModificaVersione'];
export type ModoAccesso = components['schemas']['ModoAccesso'];
export type ModuloInstallato = components['schemas']['ModuloInstallato'];
export type MotivoDelRischio = components['schemas']['MotivoDelRischio'];
export type MotivoDellInventario = components['schemas']['MotivoDellInventario'];
export type NodoAlbero = components['schemas']['NodoAlbero'];
export type NodoAllaRevisione = components['schemas']['NodoAllaRevisione'];
export type NodoDelRischio = components['schemas']['NodoDelRischio'];
export type NodoNelConfronto = components['schemas']['NodoNelConfronto'];
export type NuovaForzatura = components['schemas']['NuovaForzatura'];
export type NuovaMisura = components['schemas']['NuovaMisura'];
export type NuovaRisposta = components['schemas']['NuovaRisposta'];
export type NuovaScheda = components['schemas']['NuovaScheda'];
export type NuovaVariazione = components['schemas']['NuovaVariazione'];
export type NuovaVariazioneDelPiano = components['schemas']['NuovaVariazioneDelPiano'];
export type NuovaVersione = components['schemas']['NuovaVersione'];
export type NuovaVista = components['schemas']['NuovaVista'];
export type NuovoAlbero = components['schemas']['NuovoAlbero'];
export type NuovoDato = components['schemas']['NuovoDato'];
export type NuovoElemento = components['schemas']['NuovoElemento'];
export type NuovoIndicatore = components['schemas']['NuovoIndicatore'];
export type NuovoMioToken = components['schemas']['NuovoMioToken'];
export type NuovoNodo = components['schemas']['NuovoNodo'];
export type NuovoNome = components['schemas']['NuovoNome'];
export type NuovoOrdine = components['schemas']['NuovoOrdine'];
export type NuovoRischio = components['schemas']['NuovoRischio'];
export type NuovoToken = components['schemas']['NuovoToken'];
export type NuovoUtente = components['schemas']['NuovoUtente'];
export type ObiettivoAssegnato = components['schemas']['ObiettivoAssegnato'];
export type ObiettivoDellaScheda = components['schemas']['ObiettivoDellaScheda'];
export type Operazione = components['schemas']['Operazione'];
export type OrdineCollezioni = components['schemas']['OrdineCollezioni'];
export type Pacchetto = components['schemas']['Pacchetto'];
export type PaginaDiElementi = components['schemas']['PaginaDiElementi'];
export type PaginaDiFile = components['schemas']['PaginaDiFile'];
export type Parametro = components['schemas']['Parametro'];
export type ParteDelNodo = components['schemas']['ParteDelNodo'];
export type ParteDellaScheda = components['schemas']['ParteDellaScheda'];
export type ParteNelConto = components['schemas']['ParteNelConto'];
export type PerUnRequisito = components['schemas']['PerUnRequisito'];
export type PerUnaMotivazione = components['schemas']['PerUnaMotivazione'];
export type PerUnaRelazione = components['schemas']['PerUnaRelazione'];
export type Periodicita = components['schemas']['Periodicita'];
export type Permesso = components['schemas']['Permesso'];
export type Persona = components['schemas']['Persona'];
export type PersonaDelRischio = components['schemas']['PersonaDelRischio'];
export type PersonaDellaScheda = components['schemas']['PersonaDellaScheda'];
export type PesoDelNodo = components['schemas']['PesoDelNodo'];
export type PianoAllaRevisione = components['schemas']['PianoAllaRevisione'];
export type PianoRiportato = components['schemas']['PianoRiportato'];
export type Pillola = components['schemas']['Pillola'];
export type ProblemDetail = components['schemas']['ProblemDetail'];
export type ProblemaDiRiga = components['schemas']['ProblemaDiRiga'];
export type ProcessoDelModulo = components['schemas']['ProcessoDelModulo'];
export type Progetto = components['schemas']['Progetto'];
export type PropostaDellAssistente = components['schemas']['PropostaDellAssistente'];
export type PropostaDiVariazione = components['schemas']['PropostaDiVariazione'];
export type PropostaNellaVariazione = components['schemas']['PropostaNellaVariazione'];
export type ProspettoDelloStandard = components['schemas']['ProspettoDelloStandard'];
export type ProvaCollegamento = components['schemas']['ProvaCollegamento'];
export type PunteggioDellaVoce = components['schemas']['PunteggioDellaVoce'];
export type Quando = components['schemas']['Quando'];
export type RaggiungimentoDelPiano = components['schemas']['RaggiungimentoDelPiano'];
export type RaggiungimentoDiUnaVoce = components['schemas']['RaggiungimentoDiUnaVoce'];
export type RegolaDellaCollezione = components['schemas']['RegolaDellaCollezione'];
export type RelazioneDelPiano = components['schemas']['RelazioneDelPiano'];
export type RequisitoDelloStandard = components['schemas']['RequisitoDelloStandard'];
export type Revisione = components['schemas']['Revisione'];
export type RevisioneCompleta = components['schemas']['RevisioneCompleta'];
export type RevisioneDelNodo = components['schemas']['RevisioneDelNodo'];
export type RevisioneDelPiano = components['schemas']['RevisioneDelPiano'];
export type RevisioneDiElemento = components['schemas']['RevisioneDiElemento'];
export type RevisioneDiRisorsa = components['schemas']['RevisioneDiRisorsa'];
export type RichiestaAllAssistente = components['schemas']['RichiestaAllAssistente'];
export type RichiestaDiAssociazione = components['schemas']['RichiestaDiAssociazione'];
export type RichiestaDiTransizione = components['schemas']['RichiestaDiTransizione'];
export type RichiestaImportazione = components['schemas']['RichiestaImportazione'];
export type RiesameDelRischio = components['schemas']['RiesameDelRischio'];
export type RiesameNuovo = components['schemas']['RiesameNuovo'];
export type RifiutoDellaForzatura = components['schemas']['RifiutoDellaForzatura'];
export type RifiutoDellaVariazione = components['schemas']['RifiutoDellaVariazione'];
export type RigaDelDocumento = components['schemas']['RigaDelDocumento'];
export type RigaDelProspetto = components['schemas']['RigaDelProspetto'];
export type RigaDiRevisione = components['schemas']['RigaDiRevisione'];
export type RiportoAlbero = components['schemas']['RiportoAlbero'];
export type RiportoFatto = components['schemas']['RiportoFatto'];
export type RiportoNelPiano = components['schemas']['RiportoNelPiano'];
export type RiportoPiano = components['schemas']['RiportoPiano'];
export type Riquadro = components['schemas']['Riquadro'];
export type RischioDelRegistro = components['schemas']['RischioDelRegistro'];
export type RischioInElenco = components['schemas']['RischioInElenco'];
export type RispostaAlRequisito = components['schemas']['RispostaAlRequisito'];
export type RisultatiDellaCollezione = components['schemas']['RisultatiDellaCollezione'];
export type Ruolo = components['schemas']['Ruolo'];
export type Salute = components['schemas']['Salute'];
export type ScalaDeiPunteggi = components['schemas']['ScalaDeiPunteggi'];
export type Scelta = components['schemas']['Scelta'];
export type Scheda = components['schemas']['Scheda'];
export type SchedaDiValutazione = components['schemas']['SchedaDiValutazione'];
export type SchedaInElenco = components['schemas']['SchedaInElenco'];
export type ScritturaValore = components['schemas']['ScritturaValore'];
export type Societa = components['schemas']['Societa'];
export type SogliaDiRischio = components['schemas']['SogliaDiRischio'];
export type Sorgente = components['schemas']['Sorgente'];
export type SpostaNodo = components['schemas']['SpostaNodo'];
export type StampaDellaCollezione = components['schemas']['StampaDellaCollezione'];
export type StandardDiRendicontazione = components['schemas']['StandardDiRendicontazione'];
export type StatoCambiato = components['schemas']['StatoCambiato'];
export type StatoDelFlusso = components['schemas']['StatoDelFlusso'];
export type StatoDelRischio = components['schemas']['StatoDelRischio'];
export type StatoDelValore = components['schemas']['StatoDelValore'];
export type StatoDellAssistente = components['schemas']['StatoDellAssistente'];
export type StatoDellInventario = components['schemas']['StatoDellInventario'];
export type StatoDellaForzatura = components['schemas']['StatoDellaForzatura'];
export type StatoDellaMisura = components['schemas']['StatoDellaMisura'];
export type StatoDellaRisposta = components['schemas']['StatoDellaRisposta'];
export type StatoDellaScheda = components['schemas']['StatoDellaScheda'];
export type StatoDellaVariazione = components['schemas']['StatoDellaVariazione'];
export type StoriaDelNodo = components['schemas']['StoriaDelNodo'];
export type Suggerimenti = components['schemas']['Suggerimenti'];
export type TestataScheda = components['schemas']['TestataScheda'];
export type TipoAlbero = components['schemas']['TipoAlbero'];
export type TipoCampo = components['schemas']['TipoCampo'];
export type TipoDiNodo = components['schemas']['TipoDiNodo'];
export type TipoDiParte = components['schemas']['TipoDiParte'];
export type TipoDiProposta = components['schemas']['TipoDiProposta'];
export type TipoDiRequisito = components['schemas']['TipoDiRequisito'];
export type TipoIntermediario = components['schemas']['TipoIntermediario'];
export type TipoRiquadro = components['schemas']['TipoRiquadro'];
export type Titolo = components['schemas']['Titolo'];
export type Token = components['schemas']['Token'];
export type TokenCreato = components['schemas']['TokenCreato'];
export type TonoMisura = components['schemas']['TonoMisura'];
export type TotalePerFonte = components['schemas']['TotalePerFonte'];
export type TotalePerMese = components['schemas']['TotalePerMese'];
export type TotalePerScope = components['schemas']['TotalePerScope'];
export type TotalePerStruttura = components['schemas']['TotalePerStruttura'];
export type TraduzioniDaScrivere = components['schemas']['TraduzioniDaScrivere'];
export type TraduzioniDiElemento = components['schemas']['TraduzioniDiElemento'];
export type Transizione = components['schemas']['Transizione'];
export type TransizioneValore = components['schemas']['TransizioneValore'];
export type Trovato = components['schemas']['Trovato'];
export type Utente = components['schemas']['Utente'];
export type ValoreDelPeriodo = components['schemas']['ValoreDelPeriodo'];
export type ValoreProposto = components['schemas']['ValoreProposto'];
export type ValoreScelta = components['schemas']['ValoreScelta'];
export type ValutazioneDelRischio = components['schemas']['ValutazioneDelRischio'];
export type VariazioneDelPiano = components['schemas']['VariazioneDelPiano'];
export type VariazioneFatta = components['schemas']['VariazioneFatta'];
export type Versione = components['schemas']['Versione'];
export type VersioneLetta = components['schemas']['VersioneLetta'];
export type Violazione = components['schemas']['Violazione'];
export type ViolazioneDiRegola = components['schemas']['ViolazioneDiRegola'];
export type Vista = components['schemas']['Vista'];
export type VistaPersonale = components['schemas']['VistaPersonale'];
export type VoceDelModello = components['schemas']['VoceDelModello'];
export type VoceDellaScheda = components['schemas']['VoceDellaScheda'];
export type Webhook = components['schemas']['Webhook'];

export const accessoApi = {
  /** Chiude la simulazione in corso: il suo token smette subito di valere. — POST /api/accesso/accedi-come/fine */
  fineSimulazione: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<void>({ method: 'POST', path: '/api/accesso/accedi-come/fine' }, options),
  /** Lavora come un'altra persona, per al più la durata dichiarata dall'installazione. — POST /api/accesso/accedi-come/{utente} */
  accediCome: (params: operations['accediCome']['parameters']['path'], options?: RequestOptions) =>
    request<operations['accediCome']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/accesso/accedi-come/{utente}', params) }, options),
  /** Chi è entrato, coi ruoli calcolati qui: serve anche quando il token viene dall'identity provider, che i ruoli di
qui non li conosce. — GET /api/accesso/chi */
  chiSono: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['chiSono']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/accesso/chi' }, options),
  /** Entra con utente e password. — POST /api/accesso/entrata */
  entrata: (params: { body: NonNullable<operations['entrata']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['entrata']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/accesso/entrata', body: params.body }, options),
  /** Come si entra in questa installazione: la pagina d'accesso non offre ciò che non c'è. — GET /api/accesso/modo */
  modo: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['modo']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/accesso/modo' }, options),
  /** Cambia la propria password. Con l'identity provider le password si gestiscono là: una impostata qui sarebbe una
porta che lo aggira. — POST /api/accesso/password */
  cambiaPassword: (params: { body: NonNullable<operations['cambiaPassword']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<void>({ method: 'POST', path: '/api/accesso/password', body: params.body }, options),
  /** Il codice dell'Authenticator dopo la password: giusto, dà il token. Il primo codice giusto rende attiva
l'associazione; un codice già accettato non vale una seconda volta, nemmeno nei suoi trenta secondi. — POST /api/accesso/secondo-fattore */
  confermaCodice: (params: { body: NonNullable<operations['confermaCodice']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['confermaCodice']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/accesso/secondo-fattore', body: params.body }, options),
  /** La chiave per l'app Authenticator, la prima volta. Chiederla di nuovo prima del primo codice giusto ne dà
un'altra, che sostituisce la prima (chi ha chiuso la pagina a metà ricomincia); una chiave già attiva non si
sostituisce con la sola password. — POST /api/accesso/secondo-fattore/associazione */
  associa: (params: { body: NonNullable<operations['associa']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['associa']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/accesso/secondo-fattore/associazione', body: params.body }, options),
};

export const alberiApi = {
  /** Gli alberi, di un esercizio o di un tipo. — GET /api/alberi */
  alberiElenco: (params: NonNullable<operations['alberiElenco']['parameters']['query']> = {}, options?: RequestOptions) =>
    request<operations['alberiElenco']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/alberi', query: { 'esercizio': params['esercizio'], 'tipo': params['tipo'] } }, options),
  /** Un albero nuovo, vuoto, per un tipo e un esercizio. — POST /api/alberi */
  alberiCrea: (params: { body: NonNullable<operations['alberiCrea']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['alberiCrea']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/alberi', body: params.body }, options),
  /** Chiude un nodo e il suo sottoalbero: restano, con i loro elementi, ma non si spostano e sotto non si aggiunge niente. — POST /api/alberi/nodi/{nodo}/chiudi */
  alberiNodoChiudi: (params: operations['alberiNodoChiudi']['parameters']['path'], options?: RequestOptions) =>
    request<operations['alberiNodoChiudi']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/alberi/nodi/{nodo}/chiudi', params) }, options),
  /** Sposta un nodo, col suo sottoalbero, sotto un altro padre o fra i suoi fratelli; le posizioni si ricalcolano. — POST /api/alberi/nodi/{nodo}/sposta */
  alberiNodoSposta: (params: operations['alberiNodoSposta']['parameters']['path'] & { body: NonNullable<operations['alberiNodoSposta']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['alberiNodoSposta']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/alberi/nodi/{nodo}/sposta', params), body: params.body }, options),
  /** I tipi d'albero; con `lingua`, le etichette in quella lingua dove il tipo le traduce. — GET /api/alberi/tipi */
  alberiTipi: (params: NonNullable<operations['alberiTipi']['parameters']['query']> = {}, options?: RequestOptions) =>
    request<operations['alberiTipi']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/alberi/tipi', query: { 'lingua': params['lingua'] } }, options),
  /** Scrive un tipo d'albero (gli amministratori). La scala si controlla sul modello di adesso. — PUT /api/alberi/tipi/{nome} */
  alberiTipoScrivi: (params: operations['alberiTipoScrivi']['parameters']['path'] & { body: NonNullable<operations['alberiTipoScrivi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['alberiTipoScrivi']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/alberi/tipi/{nome}', params), body: params.body }, options),
  /** Un albero intero, con i titoli degli elementi, in una query; con `lingua`, i titoli in quella lingua. — GET /api/alberi/{id} */
  alberiLeggi: (params: operations['alberiLeggi']['parameters']['path'] & NonNullable<operations['alberiLeggi']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['alberiLeggi']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/alberi/{id}', params), query: { 'lingua': params['lingua'] } }, options),
  /** Un nodo nuovo, per un elemento che c'è già. — POST /api/alberi/{id}/nodi */
  alberiNodoCrea: (params: operations['alberiNodoCrea']['parameters']['path'] & { body: NonNullable<operations['alberiNodoCrea']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['alberiNodoCrea']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/alberi/{id}/nodi', params), body: params.body }, options),
  /** Riporta l'albero in un esercizio nuovo: i nodi aperti, con gli stessi codici interni, ciascuno con un elemento nuovo
che ha i campi che il tipo riporta. Le copie non sono legate all'anno prima. — POST /api/alberi/{id}/riporta */
  alberiRiporta: (params: operations['alberiRiporta']['parameters']['path'] & { body: NonNullable<operations['alberiRiporta']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['alberiRiporta']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/alberi/{id}/riporta', params), body: params.body }, options),
};

export const sistemaApi = {
  /** L'aspetto del progetto: logo, nome, guscio, comandi, tema. Pubblico: la pagina d'accesso lo mostra prima dell'entrata. — GET /api/aspetto */
  aspetto: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['aspetto']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/aspetto' }, options),
  /** Un file dell'aspetto (il logo). Pubblico, come l'aspetto; solo le immagini della sua cartella. — GET /api/aspetto/{file} */
  fileDellAspetto: (params: operations['fileDellAspetto']['parameters']['path'], options?: RequestOptions) =>
    request<Blob>({ method: 'GET', path: fillPath('/api/aspetto/{file}', params) }, options),
  /** Risponde se il server è su e il database risponde: per l'healthcheck dei contenitori. — GET /api/salute */
  salute: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['salute']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/salute' }, options),
};

export const assistenteApi = {
  /** Se l'assistente è acceso, e se chi chiede lo può usare. — GET /api/assistente */
  assistenteStato: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['assistenteStato']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/assistente' }, options),
  /** Risponde a una domanda sull'esercizio, coi dati che chi chiede vede. — POST /api/assistente/domanda */
  assistenteDomanda: (params: { body: NonNullable<operations['assistenteDomanda']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['assistenteDomanda']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/assistente/domanda', body: params.body }, options),
  /** Propone la motivazione del consuntivo di un periodo: l'indicatore, il suo nodo e la sua storia di target e
consuntivi. Niente si scrive: la proposta si rivede e si salva col valore. — POST /api/assistente/motivazione */
  assistenteMotivazione: (params: { body: NonNullable<operations['assistenteMotivazione']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['assistenteMotivazione']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/assistente/motivazione', body: params.body }, options),
  /** Propone la bozza della relazione di un albero, dai raggiungimenti e dai valori. — POST /api/assistente/relazione */
  assistenteRelazione: (params: { body: NonNullable<operations['assistenteRelazione']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['assistenteRelazione']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/assistente/relazione', body: params.body }, options),
  /** Propone il testo di un requisito di uno standard, dai dati dell'esercizio che chi chiede vede. — POST /api/assistente/requisito */
  assistenteRequisito: (params: { body: NonNullable<operations['assistenteRequisito']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['assistenteRequisito']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/assistente/requisito', body: params.body }, options),
  /** Le ultime richieste al modello (gli amministratori): chi, che cosa, su che cosa, quanto, con quale esito. — GET /api/assistente/richieste */
  assistenteRichieste: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['assistenteRichieste']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/assistente/richieste' }, options),
};

export const elementiApi = {
  /** Una misura sugli elementi che chi guarda vede, intera o per gruppi (al più tre: il mese di un campo data, lo stato,
un campo). I gruppi senza elementi non ci sono. — GET /api/collezioni/{collezione}/aggregati */
  aggregati: (params: operations['aggregati']['parameters']['path'] & NonNullable<operations['aggregati']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['aggregati']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/collezioni/{collezione}/aggregati', params), query: { 'misura': params['misura'], 'campo': params['campo'], 'per': params['per'], 'per2': params['per2'], 'per3': params['per3'], 'mese': params['mese'], 'mesi': params['mesi'], 'q': params['q'], 'stato': params['stato'], 'filtro': params['filtro'] } }, options),
  /** Il codice che un elemento nuovo prenderebbe adesso, in un campo `progressivo`: una proposta per il modulo, che
la creazione ricalcola se il campo arriva vuoto. In una collezione con un progetto, il progetto è obbligatorio. — GET /api/collezioni/{collezione}/campi/{campo}/prossimo */
  prossimoValore: (params: operations['prossimoValore']['parameters']['path'] & NonNullable<operations['prossimoValore']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['prossimoValore']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/collezioni/{collezione}/campi/{campo}/prossimo', params), query: { 'progetto': params['progetto'] } }, options),
  /** I valori già usati in un campo con `suggerimenti: usati`, fra gli elementi che chi chiama legge (nel progetto
indicato, se c'è), in ordine alfabetico senza badare alle maiuscole. — GET /api/collezioni/{collezione}/campi/{campo}/usati */
  valoriUsati: (params: operations['valoriUsati']['parameters']['path'] & NonNullable<operations['valoriUsati']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['valoriUsati']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/collezioni/{collezione}/campi/{campo}/usati', params), query: { 'progetto': params['progetto'] } }, options),
  /** Le colonne del kanban: una per stato del flusso o per scelta del campo, con le prime schede, il numero e il totale. — GET /api/collezioni/{collezione}/colonne */
  colonne: (params: operations['colonne']['parameters']['path'] & NonNullable<operations['colonne']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['colonne']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/collezioni/{collezione}/colonne', params), query: { 'raggruppa': params['raggruppa'], 'totale': params['totale'], 'misura': params['misura'], 'q': params['q'], 'stato': params['stato'], 'filtro': params['filtro'], 'ordina': params['ordina'], 'dimensione': params['dimensione'], 'valore': params['valore'], 'pagina': params['pagina'] } }, options),
  /** Gli elementi di una collezione, una pagina per volta. — GET /api/collezioni/{collezione}/elementi */
  elenco: (params: operations['elenco']['parameters']['path'] & NonNullable<operations['elenco']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['elenco']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/collezioni/{collezione}/elementi', params), query: { 'q': params['q'], 'stato': params['stato'], 'filtro': params['filtro'], 'campi': params['campi'], 'ordina': params['ordina'], 'pagina': params['pagina'], 'dimensione': params['dimensione'], 'dopo': params['dopo'], 'lingua': params['lingua'] } }, options),
  /** Crea un elemento. I campi assenti prendono il valore predefinito del modello. — POST /api/collezioni/{collezione}/elementi */
  crea: (params: operations['crea']['parameters']['path'] & NonNullable<operations['crea']['parameters']['query']> & { body: NonNullable<operations['crea']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['crea']['responses'][201]['content']['application/json']>({ method: 'POST', path: fillPath('/api/collezioni/{collezione}/elementi', params), query: { 'lingua': params['lingua'] }, body: params.body }, options),
  /** Crea o aggiorna un elemento riconosciuto dalla sua chiave naturale, in qualunque stato del flusso: l'importazione
della storia (R-008). Rifatta con gli stessi dati non cambia niente; la storia la registra col motivo
«importazione», chi e quando. Vuole il permesso `importare`; perimetro, valori e regole del prodotto come sempre. — PUT /api/collezioni/{collezione}/elementi */
  importaElemento: (params: operations['importaElemento']['parameters']['path'] & { body: NonNullable<operations['importaElemento']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['importaElemento']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/collezioni/{collezione}/elementi', params), body: params.body }, options),
  /** Gli eliminati della collezione che chi chiama vede, dal più recente, al più `ELIMINATI_MASSIMI`. — GET /api/collezioni/{collezione}/eliminati */
  eliminati: (params: operations['eliminati']['parameters']['path'], options?: RequestOptions) =>
    request<operations['eliminati']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/collezioni/{collezione}/eliminati', params) }, options),
  /** Le righe dell'elenco in un file CSV, con le condizioni dell'elenco e il perimetro di chi chiama; oltre 20.000 righe
si chiede di restringere. — GET /api/collezioni/{collezione}/esportazione */
  esporta: (params: operations['esporta']['parameters']['path'] & NonNullable<operations['esporta']['parameters']['query']>, options?: RequestOptions) =>
    request<Blob>({ method: 'GET', path: fillPath('/api/collezioni/{collezione}/esportazione', params), query: { 'q': params['q'], 'stato': params['stato'], 'filtro': params['filtro'], 'ordina': params['ordina'] } }, options),
  /** Importa il file del fornitore (XML o `.p7m`): nel corpo così com'è, o come stringa JSON in base64. — POST /api/collezioni/{collezione}/fatturapa */
  importaFatturaRicevuta: (params: operations['importaFatturaRicevuta']['parameters']['path'] & { body: NonNullable<operations['importaFatturaRicevuta']['requestBody']>['content']['application/xml'] }, options?: RequestOptions) =>
    request<operations['importaFatturaRicevuta']['responses'][201]['content']['application/json']>({ method: 'POST', path: fillPath('/api/collezioni/{collezione}/fatturapa', params), body: params.body }, options),
  /** Importa un file CSV nella collezione. Con `?prova=true` dice soltanto cosa farebbe. — POST /api/collezioni/{collezione}/importazione */
  importa: (params: operations['importa']['parameters']['path'] & NonNullable<operations['importa']['parameters']['query']> & { body: NonNullable<operations['importa']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['importa']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/collezioni/{collezione}/importazione', params), query: { 'prova': params['prova'] }, body: params.body }, options),
  /** Il nuovo ordine degli elementi di una collezione ordinabile. — PUT /api/collezioni/{collezione}/ordine */
  ordina: (params: operations['ordina']['parameters']['path'] & { body: NonNullable<operations['ordina']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<void>({ method: 'PUT', path: fillPath('/api/collezioni/{collezione}/ordine', params), body: params.body }, options),
  /** L'unico elemento di una collezione singleton; 404 se non è ancora stato creato. — GET /api/collezioni/{collezione}/singleton */
  singleton: (params: operations['singleton']['parameters']['path'], options?: RequestOptions) =>
    request<operations['singleton']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/collezioni/{collezione}/singleton', params) }, options),
  /** Un elemento. — GET /api/elementi/{id} */
  leggi: (params: operations['leggi']['parameters']['path'] & NonNullable<operations['leggi']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['leggi']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/elementi/{id}', params), query: { 'lingua': params['lingua'] } }, options),
  /** Modifica un elemento: lo stato e i campi indicati. — PATCH /api/elementi/{id} */
  modifica: (params: operations['modifica']['parameters']['path'] & NonNullable<operations['modifica']['parameters']['query']> & { body: NonNullable<operations['modifica']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['modifica']['responses'][200]['content']['application/json']>({ method: 'PATCH', path: fillPath('/api/elementi/{id}', params), query: { 'lingua': params['lingua'] }, body: params.body }, options),
  /** Elimina un elemento. I collegamenti che lo indicano si tolgono; i blocchi di una pagina eliminata, se nessun
altro li usa, se ne vanno con lei. — DELETE /api/elementi/{id} */
  elimina: (params: operations['elimina']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/elementi/{id}', params) }, options),
  /** Esegue un'azione a comando sull'elemento: per chi può modificarlo. I campi impostati sono una modifica
dell'elemento, con tutti i suoi controlli; poi le scritture dell'azione, nella stessa unità di lavoro. — POST /api/elementi/{id}/azioni/{azione} */
  eseguiAzione: (params: operations['eseguiAzione']['parameters']['path'], options?: RequestOptions) =>
    request<operations['eseguiAzione']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/elementi/{id}/azioni/{azione}', params) }, options),
  /** Corregge lo stato di un elemento che non è quello reale (R-011): lo porta a qualunque stato del flusso, senza
transizione. Vuole il permesso `correggere` e un motivo; gli stati su cui il ruolo lavora restano il limite. Il
registro la tiene come «correzione», con stato prima e dopo, motivo e chi. — POST /api/elementi/{id}/correzione-stato */
  correggiStato: (params: operations['correggiStato']['parameters']['path'] & { body: NonNullable<operations['correggiStato']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['correggiStato']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/elementi/{id}/correzione-stato', params), body: params.body }, options),
  /** Il file XML della fattura, da scaricare. Un dato che manca o non va (la partita IVA della società, il CAP del
cliente, la natura di una riga) è un 400 sul suo campo. — GET /api/elementi/{id}/fatturapa */
  fatturaElettronica: (params: operations['fatturaElettronica']['parameters']['path'], options?: RequestOptions) =>
    request<Blob>({ method: 'GET', path: fillPath('/api/elementi/{id}/fatturapa', params) }, options),
  /** Rimette un elemento eliminato con lo stesso id, i dati e lo stato che aveva, e i blocchi eliminati con lui. Un
collegamento verso un elemento o un file che non c'è più si toglie, e la risposta lo dice; i controlli sono quelli
della creazione. — POST /api/elementi/{id}/ripristina */
  ripristina: (params: operations['ripristina']['parameters']['path'], options?: RequestOptions) =>
    request<operations['ripristina']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/elementi/{id}/ripristina', params) }, options),
  /** Gli invii della fattura, dal più recente, per chi la legge. — GET /api/elementi/{id}/sdi */
  inviiSdi: (params: operations['inviiSdi']['parameters']['path'], options?: RequestOptions) =>
    request<operations['inviiSdi']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/elementi/{id}/sdi', params) }, options),
  /** Manda allo SDI la fattura emessa, per chi può modificarla. La risposta è l'invio: `inviata`, o `errore` col
messaggio dell'intermediario (e allora si riprova). I dati che mancano per l'XML sono un 400 coi campi. — POST /api/elementi/{id}/sdi */
  inviaSdi: (params: operations['inviaSdi']['parameters']['path'], options?: RequestOptions) =>
    request<operations['inviaSdi']['responses'][201]['content']['application/json']>({ method: 'POST', path: fillPath('/api/elementi/{id}/sdi', params) }, options),
  /** Il PDF della stampa `stampa` dell'elemento, per chi lo vede. Gli errori del modello (un campo che non c'è, una
funzione sbagliata) tornano come regola, con la riga del modello. — GET /api/elementi/{id}/stampe/{stampa} */
  stampa: (params: operations['stampa']['parameters']['path'], options?: RequestOptions) =>
    request<Blob>({ method: 'GET', path: fillPath('/api/elementi/{id}/stampe/{stampa}', params) }, options),
  /** Le traduzioni di un elemento, in tutte le lingue del modello. — GET /api/elementi/{id}/traduzioni */
  traduzioni: (params: operations['traduzioni']['parameters']['path'], options?: RequestOptions) =>
    request<operations['traduzioni']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/elementi/{id}/traduzioni', params) }, options),
  /** Scrive le traduzioni di un elemento nelle lingue che compaiono, ognuna per intero. Vuole quello che vuole la
modifica dell'elemento: il permesso, il perimetro e le regole del prodotto (il calendario di un esercizio chiuso). — PUT /api/elementi/{id}/traduzioni */
  scriviTraduzioni: (params: operations['scriviTraduzioni']['parameters']['path'] & { body: NonNullable<operations['scriviTraduzioni']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['scriviTraduzioni']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/elementi/{id}/traduzioni', params), body: params.body }, options),
  /** Esegue una transizione del flusso: l'elemento passa allo stato in cui la transizione porta, se parte dal suo. Il
registro tiene chi l'ha eseguita, quando e con quale nota. — POST /api/elementi/{id}/transizioni/{transizione} */
  transita: (params: operations['transita']['parameters']['path'] & { body: NonNullable<operations['transita']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['transita']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/elementi/{id}/transizioni/{transizione}', params), body: params.body }, options),
  /** Cerca in tutte le collezioni che il ruolo legge; quelle senza risultati non ci sono. — GET /api/ricerca */
  cercaOvunque: (params: NonNullable<operations['cercaOvunque']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['cercaOvunque']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/ricerca', query: { 'q': params['q'], 'quanti': params['quanti'], 'lingua': params['lingua'] } }, options),
  /** Una ricevuta dall'intermediario della configurazione dell'installazione: aggiorna l'esito dell'invio del file.
Senza il segreto giusto, 403; un file che non si conosce, o mandato con un'altra configurazione, 404. — POST /api/sdi/ricevute */
  ricevutaSdi: (params: { body: NonNullable<operations['ricevutaSdi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<void>({ method: 'POST', path: '/api/sdi/ricevute', body: params.body }, options),
  /** Una ricevuta dall'intermediario configurato per la società (R-102). — POST /api/sdi/ricevute/{societa} */
  ricevutaSdiDellaSocieta: (params: operations['ricevutaSdiDellaSocieta']['parameters']['path'] & { body: NonNullable<operations['ricevutaSdiDellaSocieta']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<void>({ method: 'POST', path: fillPath('/api/sdi/ricevute/{societa}', params), body: params.body }, options),
  /** I titoli di alcuni elementi, di qualunque collezione: per mostrare i collegamenti. — GET /api/titoli */
  titoli: (params: NonNullable<operations['titoli']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['titoli']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/titoli', query: { 'ids': params['ids'] } }, options),
};

export const modelloApi = {
  /** Le ultime esecuzioni di un'azione pianificata, dalla più recente. — GET /api/collezioni/{collezione}/azioni/{azione}/esecuzioni */
  esecuzioniPianificate: (params: operations['esecuzioniPianificate']['parameters']['path'], options?: RequestOptions) =>
    request<operations['esecuzioniPianificate']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/collezioni/{collezione}/azioni/{azione}/esecuzioni', params) }, options),
  /** Esegue subito un'azione pianificata, senza aspettare il suo orario (per provarla). Non sposta il prossimo giro. — POST /api/collezioni/{collezione}/azioni/{azione}/esecuzioni */
  eseguiPianificata: (params: operations['eseguiPianificata']['parameters']['path'], options?: RequestOptions) =>
    request<operations['eseguiPianificata']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/collezioni/{collezione}/azioni/{azione}/esecuzioni', params) }, options),
  /** Le estensioni compilate in questo eseguibile, che un modulo può richiedere. — GET /api/estensioni */
  estensioni: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['estensioni']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/estensioni' }, options),
  /** Il modello dei contenuti: cartelle, flussi, collezioni e campi. — GET /api/modello */
  modello: (params: NonNullable<operations['modello']['parameters']['query']> = {}, options?: RequestOptions) =>
    request<operations['modello']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/modello', query: { 'lingua': params['lingua'] } }, options),
  /** Le cartelle della barra, tutte insieme. Una cartella che qualche collezione usa non si toglie. — PUT /api/modello/cartelle */
  salvaCartelle: (params: { body: NonNullable<operations['salvaCartelle']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['salvaCartelle']['responses'][200]['content']['application/json']>({ method: 'PUT', path: '/api/modello/cartelle', body: params.body }, options),
  /** Crea una collezione o ne sostituisce la definizione. Con `?prova=true` dice soltanto gli effetti. — PUT /api/modello/collezioni/{nome} */
  salvaCollezione: (params: operations['salvaCollezione']['parameters']['path'] & NonNullable<operations['salvaCollezione']['parameters']['query']> & { body: NonNullable<operations['salvaCollezione']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['salvaCollezione']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/modello/collezioni/{nome}', params), query: { 'prova': params['prova'] }, body: params.body }, options),
  /** Elimina una collezione e i suoi elementi. Non si può se un'altra collezione la usa (un collegamento, un blocco). — DELETE /api/modello/collezioni/{nome} */
  eliminaCollezione: (params: operations['eliminaCollezione']['parameters']['path'] & NonNullable<operations['eliminaCollezione']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['eliminaCollezione']['responses'][200]['content']['application/json']>({ method: 'DELETE', path: fillPath('/api/modello/collezioni/{nome}', params), query: { 'prova': params['prova'] } }, options),
  /** Rinomina un campo: nella definizione, nei dati, nelle versioni aperte, e dove altri lo nominano (i campi del suo
gruppo, l'o2m che lo usa come inverso, i modelli di testo, le colonne della collezione e degli o2m che la mostrano in
tabella, l'ordine della collezione e delle sue viste). Una colonna rinominata resta al suo posto (R-076). — POST /api/modello/collezioni/{nome}/campi/{campo}/rinomina */
  rinominaCampo: (params: operations['rinominaCampo']['parameters']['path'] & { body: NonNullable<operations['rinominaCampo']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['rinominaCampo']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/modello/collezioni/{nome}/campi/{campo}/rinomina', params), body: params.body }, options),
  /** Crea un flusso o lo cambia. Uno stato che qualche elemento ha ancora non si toglie: prima li si sposta. — PUT /api/modello/flussi/{nome} */
  salvaFlusso: (params: operations['salvaFlusso']['parameters']['path'] & { body: NonNullable<operations['salvaFlusso']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['salvaFlusso']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/modello/flussi/{nome}', params), body: params.body }, options),
  /** Elimina un flusso che nessuna collezione usa. Tolto «pubblicazione», torna quello predefinito. — DELETE /api/modello/flussi/{nome} */
  eliminaFlusso: (params: operations['eliminaFlusso']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/modello/flussi/{nome}', params) }, options),
  /** Scrive le lingue del modello e le traduzioni delle sue etichette (gli amministratori). — PUT /api/modello/lingue */
  salvaLingue: (params: { body: NonNullable<operations['salvaLingue']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['salvaLingue']['responses'][200]['content']['application/json']>({ method: 'PUT', path: '/api/modello/lingue', body: params.body }, options),
  /** L'ordine delle collezioni nella barra. — PUT /api/modello/ordine */
  ordinaCollezioni: (params: { body: NonNullable<operations['ordinaCollezioni']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<void>({ method: 'PUT', path: '/api/modello/ordine', body: params.body }, options),
  /** I moduli installati. — GET /api/moduli */
  moduli: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['moduli']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/moduli' }, options),
  /** Installa un modulo, o lo aggiorna se c'è già. Con `?prova=true` dice soltanto gli effetti. — PUT /api/moduli/{nome} */
  installaModulo: (params: operations['installaModulo']['parameters']['path'] & NonNullable<operations['installaModulo']['parameters']['query']> & { body: NonNullable<operations['installaModulo']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['installaModulo']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/moduli/{nome}', params), query: { 'prova': params['prova'] }, body: params.body }, options),
  /** Toglie un modulo con le sue collezioni e i loro elementi; i permessi sulle sue collezioni lasciano i ruoli. Con
`?prova=true` dice soltanto gli effetti. — DELETE /api/moduli/{nome} */
  togliModulo: (params: operations['togliModulo']['parameters']['path'] & NonNullable<operations['togliModulo']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['togliModulo']['responses'][200]['content']['application/json']>({ method: 'DELETE', path: fillPath('/api/moduli/{nome}', params), query: { 'prova': params['prova'] } }, options),
};

export const visteApi = {
  /** Le viste personali di chi chiama su una collezione, per nome. — GET /api/collezioni/{collezione}/viste */
  visteMie: (params: operations['visteMie']['parameters']['path'], options?: RequestOptions) =>
    request<operations['visteMie']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/collezioni/{collezione}/viste', params) }, options),
  /** Salva una vista personale nuova. Con un token ristretto o in «accedi come» non si salva. — POST /api/collezioni/{collezione}/viste */
  vistaCrea: (params: operations['vistaCrea']['parameters']['path'] & { body: NonNullable<operations['vistaCrea']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['vistaCrea']['responses'][201]['content']['application/json']>({ method: 'POST', path: fillPath('/api/collezioni/{collezione}/viste', params), body: params.body }, options),
  /** Rinomina una vista personale o ne cambia le condizioni. La vista di un altro, per chi chiama, non esiste. — PUT /api/viste/{id} */
  vistaAggiorna: (params: operations['vistaAggiorna']['parameters']['path'] & { body: NonNullable<operations['vistaAggiorna']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['vistaAggiorna']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/viste/{id}', params), body: params.body }, options),
  /** Elimina una vista personale; gli elementi non cambiano. — DELETE /api/viste/{id} */
  vistaElimina: (params: operations['vistaElimina']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/viste/{id}', params) }, options),
};

export const versioniApi = {
  /** Le versioni di un elemento, la più recente prima. — GET /api/elementi/{id}/versioni */
  versioni: (params: operations['versioni']['parameters']['path'], options?: RequestOptions) =>
    request<operations['versioni']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/elementi/{id}/versioni', params) }, options),
  /** Apre una versione di un elemento di una collezione versionata, o di un suo blocco. — POST /api/elementi/{id}/versioni */
  apriVersione: (params: operations['apriVersione']['parameters']['path'] & { body: NonNullable<operations['apriVersione']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['apriVersione']['responses'][201]['content']['application/json']>({ method: 'POST', path: fillPath('/api/elementi/{id}/versioni', params), body: params.body }, options),
  /** Una variazione: più versioni promosse insieme in una sola revisione, con un nome e l'atto che la adotta. O tutte o
nessuna; il permesso di promuovere vale per la collezione di ciascuna. — POST /api/variazioni */
  variazione: (params: { body: NonNullable<operations['variazione']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['variazione']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/variazioni', body: params.body }, options),
  /** Una versione, con i dati dell'elemento come sarebbero dopo la promozione. — GET /api/versioni/{id} */
  leggiVersione: (params: operations['leggiVersione']['parameters']['path'], options?: RequestOptions) =>
    request<operations['leggiVersione']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/versioni/{id}', params) }, options),
  /** Cambia i campi di una versione aperta. I dati risultanti si controllano come quelli di un elemento. — PATCH /api/versioni/{id} */
  aggiornaVersione: (params: operations['aggiornaVersione']['parameters']['path'] & { body: NonNullable<operations['aggiornaVersione']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['aggiornaVersione']['responses'][200]['content']['application/json']>({ method: 'PATCH', path: fillPath('/api/versioni/{id}', params), body: params.body }, options),
  /** Scarta una versione. — DELETE /api/versioni/{id} */
  scartaVersione: (params: operations['scartaVersione']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/versioni/{id}', params) }, options),
  /** Promuove una versione: i suoi campi passano sull'elemento, e con lei le versioni con lo stesso nome dei blocchi
dell'elemento. Serve il permesso di promuovere. — POST /api/versioni/{id}/promuovi */
  promuovi: (params: operations['promuovi']['parameters']['path'], options?: RequestOptions) =>
    request<operations['promuovi']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/versioni/{id}/promuovi', params) }, options),
};

export const emissioniApi = {
  /** Il catalogo delle fonti; con `lingua`, le etichette in quella lingua. — GET /api/emissioni/catalogo */
  emissioniCatalogo: (params: NonNullable<operations['emissioniCatalogo']['parameters']['query']> = {}, options?: RequestOptions) =>
    request<operations['emissioniCatalogo']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/emissioni/catalogo', query: { 'lingua': params['lingua'] } }, options),
  /** Scrive il catalogo (gli amministratori). — PUT /api/emissioni/catalogo */
  emissioniCatalogoScrivi: (params: { body: NonNullable<operations['emissioniCatalogoScrivi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['emissioniCatalogoScrivi']['responses'][200]['content']['application/json']>({ method: 'PUT', path: '/api/emissioni/catalogo', body: params.body }, options),
  /** Corregge un dato, a inventario aperto. — PATCH /api/emissioni/dati/{id} */
  emissioniDatoModifica: (params: operations['emissioniDatoModifica']['parameters']['path'] & { body: NonNullable<operations['emissioniDatoModifica']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['emissioniDatoModifica']['responses'][200]['content']['application/json']>({ method: 'PATCH', path: fillPath('/api/emissioni/dati/{id}', params), body: params.body }, options),
  /** Elimina un dato, a inventario aperto. — DELETE /api/emissioni/dati/{id} */
  emissioniDatoElimina: (params: operations['emissioniDatoElimina']['parameters']['path'], options?: RequestOptions) =>
    request<operations['emissioniDatoElimina']['responses'][200]['content']['application/json']>({ method: 'DELETE', path: fillPath('/api/emissioni/dati/{id}', params) }, options),
  /** L'inventario delle emissioni di un esercizio: i dati e i totali; con `lingua`, le etichette e i titoli tradotti. — GET /api/emissioni/inventari/{esercizio} */
  emissioniInventario: (params: operations['emissioniInventario']['parameters']['path'] & NonNullable<operations['emissioniInventario']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['emissioniInventario']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/emissioni/inventari/{esercizio}', params), query: { 'lingua': params['lingua'] } }, options),
  /** Chiude l'inventario: i suoi dati non cambiano più, e i suoi totali si possono riportare nel piano. — POST /api/emissioni/inventari/{esercizio}/chiudi */
  emissioniChiudi: (params: operations['emissioniChiudi']['parameters']['path'], options?: RequestOptions) =>
    request<operations['emissioniChiudi']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/emissioni/inventari/{esercizio}/chiudi', params) }, options),
  /** Un dato di attività nuovo, a inventario aperto. — POST /api/emissioni/inventari/{esercizio}/dati */
  emissioniDatoCrea: (params: operations['emissioniDatoCrea']['parameters']['path'] & { body: NonNullable<operations['emissioniDatoCrea']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['emissioniDatoCrea']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/emissioni/inventari/{esercizio}/dati', params), body: params.body }, options),
  /** Riapre l'inventario, col motivo. — POST /api/emissioni/inventari/{esercizio}/riapri */
  emissioniRiapri: (params: operations['emissioniRiapri']['parameters']['path'] & { body: NonNullable<operations['emissioniRiapri']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['emissioniRiapri']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/emissioni/inventari/{esercizio}/riapri', params), body: params.body }, options),
  /** Riporta un totale dell'inventario chiuso nel piano: il consuntivo dell'indicatore annuale, in t CO2e. — POST /api/emissioni/inventari/{esercizio}/riporta */
  emissioniRiporta: (params: operations['emissioniRiporta']['parameters']['path'] & { body: NonNullable<operations['emissioniRiporta']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['emissioniRiporta']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/emissioni/inventari/{esercizio}/riporta', params), body: params.body }, options),
};

export const integrazioniApi = {
  /** Riceve un evento firmato da una sorgente dichiarata. Non vuole un token: la firma è l'autenticazione. — POST /api/eventi/{sorgente} */
  riceviEvento: (params: operations['riceviEvento']['parameters']['path'] & { body: NonNullable<operations['riceviEvento']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['riceviEvento']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/eventi/{sorgente}', params), body: params.body }, options),
  /** Le sorgenti di eventi, senza i loro segreti. — GET /api/sorgenti */
  sorgenti: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['sorgenti']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/sorgenti' }, options),
  /** Crea una sorgente (col segreto del webhook che la manda) o la cambia. — PUT /api/sorgenti/{nome} */
  salvaSorgente: (params: operations['salvaSorgente']['parameters']['path'] & { body: NonNullable<operations['salvaSorgente']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['salvaSorgente']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/sorgenti/{nome}', params), body: params.body }, options),
  /** Elimina una sorgente e gli eventi ricevuti da lei. — DELETE /api/sorgenti/{nome} */
  eliminaSorgente: (params: operations['eliminaSorgente']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/sorgenti/{nome}', params) }, options),
  /** Gli ultimi eventi ricevuti da una sorgente, per vedere se arrivano. — GET /api/sorgenti/{nome}/eventi */
  eventiRicevuti: (params: operations['eventiRicevuti']['parameters']['path'], options?: RequestOptions) =>
    request<operations['eventiRicevuti']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/sorgenti/{nome}/eventi', params) }, options),
  /** I token, senza il loro testo. — GET /api/token */
  tokenElenco: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['tokenElenco']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/token' }, options),
  /** Un token nuovo: il suo testo è nella risposta, e non si potrà rileggere. — POST /api/token */
  tokenCrea: (params: { body: NonNullable<operations['tokenCrea']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['tokenCrea']['responses'][201]['content']['application/json']>({ method: 'POST', path: '/api/token', body: params.body }, options),
  /** I token di chi chiama, senza il loro testo: per vedere quando sono stati usati e revocarli. — GET /api/token/miei */
  tokenMiei: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['tokenMiei']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/token/miei' }, options),
  /** Crea un token per chi chiama (R-008), anche ristretto: agisce come lui, al più col suo ruolo, e scade entro un
anno. Con un token ristretto o in «accedi come» non si crea. — POST /api/token/miei */
  tokenCreaMio: (params: { body: NonNullable<operations['tokenCreaMio']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['tokenCreaMio']['responses'][201]['content']['application/json']>({ method: 'POST', path: '/api/token/miei', body: params.body }, options),
  /** Revoca un token: da subito non apre più niente. L'amministratore revoca ogni token, un utente i propri; il token
di un altro, per lui, non esiste. Con un token ristretto non si revoca niente. — DELETE /api/token/{id} */
  tokenRevoca: (params: operations['tokenRevoca']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/token/{id}', params) }, options),
  /** I webhook. — GET /api/webhook */
  webhookElenco: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['webhookElenco']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/webhook' }, options),
  /** Un webhook nuovo, col suo segreto per la firma. — POST /api/webhook */
  webhookCrea: (params: { body: NonNullable<operations['webhookCrea']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['webhookCrea']['responses'][201]['content']['application/json']>({ method: 'POST', path: '/api/webhook', body: params.body }, options),
  /** Cambia un webhook; il segreto resta. — PUT /api/webhook/{id} */
  webhookModifica: (params: operations['webhookModifica']['parameters']['path'] & { body: NonNullable<operations['webhookModifica']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['webhookModifica']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/webhook/{id}', params), body: params.body }, options),
  /** Elimina un webhook, con le sue consegne. — DELETE /api/webhook/{id} */
  webhookElimina: (params: operations['webhookElimina']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/webhook/{id}', params) }, options),
  /** Le ultime 50 consegne di un webhook, dalla più recente. — GET /api/webhook/{id}/consegne */
  webhookConsegne: (params: operations['webhookConsegne']['parameters']['path'], options?: RequestOptions) =>
    request<operations['webhookConsegne']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/webhook/{id}/consegne', params) }, options),
  /** Manda al webhook un evento di prova (`ping`), per vedere se il destinatario risponde e verifica la firma. — POST /api/webhook/{id}/prova */
  webhookProva: (params: operations['webhookProva']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'POST', path: fillPath('/api/webhook/{id}/prova', params) }, options),
};

export const fileApi = {
  /** L'archivio dei file, il più recente prima. — GET /api/file */
  archivio: (params: NonNullable<operations['archivio']['parameters']['query']> = {}, options?: RequestOptions) =>
    request<operations['archivio']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/file', query: { 'q': params['q'], 'immagini': params['immagini'], 'pagina': params['pagina'], 'dimensione': params['dimensione'] } }, options),
  /** Carica un file nell'archivio. — POST /api/file */
  carica: (params: { body: FormData }, options?: RequestOptions) =>
    request<operations['carica']['responses'][201]['content']['application/json']>({ method: 'POST', path: '/api/file', body: params.body }, options),
  /** I metadati di un file. — GET /api/file/{id} */
  leggiFile: (params: operations['leggiFile']['parameters']['path'], options?: RequestOptions) =>
    request<operations['leggiFile']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/file/{id}', params) }, options),
  /** Cambia i metadati di un file. — PUT /api/file/{id} */
  modificaFile: (params: operations['modificaFile']['parameters']['path'] & { body: NonNullable<operations['modificaFile']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['modificaFile']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/file/{id}', params), body: params.body }, options),
  /** Elimina un file; i campi che lo usano restano vuoti. — DELETE /api/file/{id} */
  eliminaFile: (params: operations['eliminaFile']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/file/{id}', params) }, options),
  /** Il contenuto di un file, se si chiede ridimensionato o convertito. È pubblico, come gli asset di Directus:
il sito lo usa nelle `<img>`. — GET /api/file/{id}/contenuto */
  contenuto: (params: operations['contenuto']['parameters']['path'] & NonNullable<operations['contenuto']['parameters']['query']>, options?: RequestOptions) =>
    request<Blob>({ method: 'GET', path: fillPath('/api/file/{id}/contenuto', params), query: { 'larghezza': params['larghezza'], 'altezza': params['altezza'], 'adatta': params['adatta'], 'formato': params['formato'], 'scarica': params['scarica'], 'scade': params['scade'], 'firma': params['firma'] } }, options),
};

export const utentiApi = {
  /** I gruppi di utenti. — GET /api/gruppi */
  gruppi: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['gruppi']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/gruppi' }, options),
  /** Crea un gruppo o ne cambia l'etichetta. — PUT /api/gruppi/{nome} */
  salvaGruppo: (params: operations['salvaGruppo']['parameters']['path'] & { body: NonNullable<operations['salvaGruppo']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['salvaGruppo']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/gruppi/{nome}', params), body: params.body }, options),
  /** Elimina un gruppo: i suoi utenti restano, senza di lui. — DELETE /api/gruppi/{nome} */
  eliminaGruppo: (params: operations['eliminaGruppo']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/gruppi/{nome}', params) }, options),
  /** Le persone, per scegliere a chi assegnare qualcosa (il responsabile di un elemento). — GET /api/persone */
  personeAssegnabili: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['personeAssegnabili']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/persone' }, options),
  /** I progetti. — GET /api/progetti */
  elencoProgetti: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['elencoProgetti']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/progetti' }, options),
  /** Crea un progetto o ne cambia l'etichetta. — PUT /api/progetti/{nome} */
  salvaProgetto: (params: operations['salvaProgetto']['parameters']['path'] & { body: NonNullable<operations['salvaProgetto']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['salvaProgetto']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/progetti/{nome}', params), body: params.body }, options),
  /** Elimina un progetto: i suoi utenti restano, senza di lui. Gli elementi che portano il suo codice restano, e
nessuno con l'ambito «progetto» li vede più. — DELETE /api/progetti/{nome} */
  eliminaProgetto: (params: operations['eliminaProgetto']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/progetti/{nome}', params) }, options),
  /** I ruoli coi loro permessi. — GET /api/ruoli */
  ruoli: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['ruoli']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/ruoli' }, options),
  /** PUT /api/ruoli/{nome} */
  salvaRuolo: (params: operations['salvaRuolo']['parameters']['path'] & { body: NonNullable<operations['salvaRuolo']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['salvaRuolo']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/ruoli/{nome}', params), body: params.body }, options),
  /** Elimina un ruolo che nessuno usa. — DELETE /api/ruoli/{nome} */
  eliminaRuolo: (params: operations['eliminaRuolo']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/ruoli/{nome}', params) }, options),
  /** Gli utenti, anche i disattivati. — GET /api/utenti */
  utenti: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['utenti']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/utenti' }, options),
  /** Un utente nuovo. — POST /api/utenti */
  nuovoUtente: (params: { body: NonNullable<operations['nuovoUtente']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['nuovoUtente']['responses'][201]['content']['application/json']>({ method: 'POST', path: '/api/utenti', body: params.body }, options),
  /** Cambia nome, cognome, email, ruolo, gruppi, progetti o password di un utente. — PATCH /api/utenti/{id} */
  modificaUtente: (params: operations['modificaUtente']['parameters']['path'] & { body: NonNullable<operations['modificaUtente']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['modificaUtente']['responses'][200]['content']['application/json']>({ method: 'PATCH', path: fillPath('/api/utenti/{id}', params), body: params.body }, options),
  /** Elimina un utente. Sé stessi no. — DELETE /api/utenti/{id} */
  eliminaUtente: (params: operations['eliminaUtente']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/utenti/{id}', params) }, options),
  /** Disattiva un utente: non entra più, i suoi token smettono di valere, resta autore di ciò che ha scritto. — POST /api/utenti/{id}/disattivazione */
  disattivaUtente: (params: operations['disattivaUtente']['parameters']['path'], options?: RequestOptions) =>
    request<operations['disattivaUtente']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/utenti/{id}/disattivazione', params) }, options),
  /** Riattiva un utente, se il suo username non è stato preso nel frattempo. — DELETE /api/utenti/{id}/disattivazione */
  riattivaUtente: (params: operations['riattivaUtente']['parameters']['path'], options?: RequestOptions) =>
    request<operations['riattivaUtente']['responses'][200]['content']['application/json']>({ method: 'DELETE', path: fillPath('/api/utenti/{id}/disattivazione', params) }, options),
  /** Azzera l'Authenticator di un utente: al prossimo accesso lo associa di nuovo. — DELETE /api/utenti/{id}/secondo-fattore */
  azzeraSecondoFattore: (params: operations['azzeraSecondoFattore']['parameters']['path'], options?: RequestOptions) =>
    request<operations['azzeraSecondoFattore']['responses'][200]['content']['application/json']>({ method: 'DELETE', path: fillPath('/api/utenti/{id}/secondo-fattore', params) }, options),
};

export const pianoApi = {
  /** Tutti gli indicatori di un albero coi valori, nell'ordine dei nodi: la consuntivazione. — GET /api/piano/alberi/{albero} */
  pianoDellAlbero: (params: operations['pianoDellAlbero']['parameters']['path'], options?: RequestOptions) =>
    request<operations['pianoDellAlbero']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/piano/alberi/{albero}', params) }, options),
  /** Che cosa è cambiato nel piano di un albero fra le revisioni `da` e `a`. — GET /api/piano/alberi/{albero}/confronto */
  pianoConfronto: (params: operations['pianoConfronto']['parameters']['path'] & NonNullable<operations['pianoConfronto']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['pianoConfronto']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/piano/alberi/{albero}/confronto', params), query: { 'da': params['da'], 'a': params['a'] } }, options),
  /** GET /api/piano/alberi/{albero}/forzature */
  pianoForzature: (params: operations['pianoForzature']['parameters']['path'], options?: RequestOptions) =>
    request<operations['pianoForzature']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/piano/alberi/{albero}/forzature', params) }, options),
  /** Il raggiungimento del piano di adesso. — GET /api/piano/alberi/{albero}/raggiungimento */
  pianoRaggiungimento: (params: operations['pianoRaggiungimento']['parameters']['path'], options?: RequestOptions) =>
    request<operations['pianoRaggiungimento']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/piano/alberi/{albero}/raggiungimento', params) }, options),
  /** La relazione: il piano all'ultima revisione dell'esercizio, coi consuntivi di adesso, il raggiungimento e le
forzature. — GET /api/piano/alberi/{albero}/relazione */
  pianoRelazione: (params: operations['pianoRelazione']['parameters']['path'] & NonNullable<operations['pianoRelazione']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['pianoRelazione']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/piano/alberi/{albero}/relazione', params), query: { 'alla': params['alla'] } }, options),
  /** Le revisioni che hanno toccato l'albero, dalla più recente. — GET /api/piano/alberi/{albero}/revisioni */
  pianoRevisioni: (params: operations['pianoRevisioni']['parameters']['path'], options?: RequestOptions) =>
    request<operations['pianoRevisioni']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/piano/alberi/{albero}/revisioni', params) }, options),
  /** Il piano di un albero com'era subito dopo la revisione `alla`. — GET /api/piano/alberi/{albero}/stato */
  pianoAllaRevisione: (params: operations['pianoAllaRevisione']['parameters']['path'] & NonNullable<operations['pianoAllaRevisione']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['pianoAllaRevisione']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/piano/alberi/{albero}/stato', params), query: { 'alla': params['alla'] } }, options),
  /** Le variazioni del piano di un albero, dalla più recente. — GET /api/piano/alberi/{albero}/variazioni */
  pianoVariazioni: (params: operations['pianoVariazioni']['parameters']['path'], options?: RequestOptions) =>
    request<operations['pianoVariazioni']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/piano/alberi/{albero}/variazioni', params) }, options),
  /** Una variazione nuova, aperta e senza proposte, col numero che segue nell'albero. — POST /api/piano/alberi/{albero}/variazioni */
  pianoVariazioneCrea: (params: operations['pianoVariazioneCrea']['parameters']['path'] & { body: NonNullable<operations['pianoVariazioneCrea']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['pianoVariazioneCrea']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/piano/alberi/{albero}/variazioni', params), body: params.body }, options),
  /** Propone una forzatura: il motivo è obbligatorio. Una proposta di prima sullo stesso nodo o indicatore è superata. — POST /api/piano/forzature */
  pianoForzaturaProponi: (params: { body: NonNullable<operations['pianoForzaturaProponi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['pianoForzaturaProponi']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/piano/forzature', body: params.body }, options),
  /** POST /api/piano/forzature/{id}/respingi */
  pianoForzaturaRespingi: (params: operations['pianoForzaturaRespingi']['parameters']['path'] & { body: NonNullable<operations['pianoForzaturaRespingi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['pianoForzaturaRespingi']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/piano/forzature/{id}/respingi', params), body: params.body }, options),
  /** POST /api/piano/forzature/{id}/valida */
  pianoForzaturaValida: (params: operations['pianoForzaturaValida']['parameters']['path'], options?: RequestOptions) =>
    request<operations['pianoForzaturaValida']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/piano/forzature/{id}/valida', params) }, options),
  /** Cambia la definizione di un indicatore. La periodicità cambia solo finché i valori sono vuoti. — PATCH /api/piano/indicatori/{id} */
  pianoIndicatoreModifica: (params: operations['pianoIndicatoreModifica']['parameters']['path'] & { body: NonNullable<operations['pianoIndicatoreModifica']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['pianoIndicatoreModifica']['responses'][200]['content']['application/json']>({ method: 'PATCH', path: fillPath('/api/piano/indicatori/{id}', params), body: params.body }, options),
  /** Chiude un indicatore: resta coi suoi valori, ma non si scrive più e non si riporta. — POST /api/piano/indicatori/{id}/chiudi */
  pianoIndicatoreChiudi: (params: operations['pianoIndicatoreChiudi']['parameters']['path'], options?: RequestOptions) =>
    request<operations['pianoIndicatoreChiudi']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/piano/indicatori/{id}/chiudi', params) }, options),
  /** Scrive target, consuntivo e motivazione di un periodo. Un valore riscritto torna in lavorazione; dove la scala non
chiede validazione è validato, e un consuntivo fuori target vuole la motivazione. — PUT /api/piano/indicatori/{id}/valori/{periodo} */
  pianoValoreScrivi: (params: operations['pianoValoreScrivi']['parameters']['path'] & { body: NonNullable<operations['pianoValoreScrivi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['pianoValoreScrivi']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/piano/indicatori/{id}/valori/{periodo}', params), body: params.body }, options),
  /** Propone, valida o respinge il valore di un periodo, dove la scala chiede la validazione. — POST /api/piano/indicatori/{id}/valori/{periodo}/{transizione} */
  pianoValoreTransita: (params: operations['pianoValoreTransita']['parameters']['path'] & { body: NonNullable<operations['pianoValoreTransita']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['pianoValoreTransita']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/piano/indicatori/{id}/valori/{periodo}/{transizione}', params), body: params.body }, options),
  /** Gli indicatori di un nodo, coi valori. — GET /api/piano/nodi/{nodo}/indicatori */
  pianoIndicatori: (params: operations['pianoIndicatori']['parameters']['path'], options?: RequestOptions) =>
    request<operations['pianoIndicatori']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/piano/nodi/{nodo}/indicatori', params) }, options),
  /** Un indicatore nuovo su un nodo, con un valore vuoto per periodo. — POST /api/piano/nodi/{nodo}/indicatori */
  pianoIndicatoreCrea: (params: operations['pianoIndicatoreCrea']['parameters']['path'] & { body: NonNullable<operations['pianoIndicatoreCrea']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['pianoIndicatoreCrea']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/piano/nodi/{nodo}/indicatori', params), body: params.body }, options),
  /** Il peso di un nodo fra i fratelli, nel raggiungimento del padre. — PUT /api/piano/nodi/{nodo}/peso */
  pianoNodoPeso: (params: operations['pianoNodoPeso']['parameters']['path'] & { body: NonNullable<operations['pianoNodoPeso']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<void>({ method: 'PUT', path: fillPath('/api/piano/nodi/{nodo}/peso', params), body: params.body }, options),
  /** La storia di un nodo: le revisioni che hanno toccato il nodo, il suo elemento, il peso, i suoi indicatori e i loro
valori, ciascuna coi cambi. — GET /api/piano/nodi/{nodo}/storia */
  pianoStoriaDelNodo: (params: operations['pianoStoriaDelNodo']['parameters']['path'], options?: RequestOptions) =>
    request<operations['pianoStoriaDelNodo']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/piano/nodi/{nodo}/storia', params) }, options),
  /** Gli indicatori aperti di un albero passano a quello dell'esercizio nuovo, sui nodi aperti con lo stesso codice
interno che portano indicatori e non hanno già un indicatore con lo stesso codice. I valori nascono vuoti; la base
è l'ultimo consuntivo, se c'è. — POST /api/piano/riporta */
  pianoRiporta: (params: { body: NonNullable<operations['pianoRiporta']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['pianoRiporta']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/piano/riporta', body: params.body }, options),
  /** GET /api/piano/variazioni/{id} */
  pianoVariazione: (params: operations['pianoVariazione']['parameters']['path'], options?: RequestOptions) =>
    request<operations['pianoVariazione']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/piano/variazioni/{id}', params) }, options),
  /** Il nome e l'atto di una variazione aperta. — PATCH /api/piano/variazioni/{id} */
  pianoVariazioneModifica: (params: operations['pianoVariazioneModifica']['parameters']['path'] & { body: NonNullable<operations['pianoVariazioneModifica']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['pianoVariazioneModifica']['responses'][200]['content']['application/json']>({ method: 'PATCH', path: fillPath('/api/piano/variazioni/{id}', params), body: params.body }, options),
  /** Approva la variazione: tutte le proposte in una revisione col nome e l'atto, o nessuna. — POST /api/piano/variazioni/{id}/approva */
  pianoVariazioneApprova: (params: operations['pianoVariazioneApprova']['parameters']['path'], options?: RequestOptions) =>
    request<operations['pianoVariazioneApprova']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/piano/variazioni/{id}/approva', params) }, options),
  /** Aggiunge una proposta in fondo; prima la prova con tutte le altre. — POST /api/piano/variazioni/{id}/proposte */
  pianoVariazioneProponi: (params: operations['pianoVariazioneProponi']['parameters']['path'] & { body: NonNullable<operations['pianoVariazioneProponi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['pianoVariazioneProponi']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/piano/variazioni/{id}/proposte', params), body: params.body }, options),
  /** Toglie una proposta; quelle che restano si provano ancora (una può nominare quella tolta). — DELETE /api/piano/variazioni/{id}/proposte/{proposta} */
  pianoVariazioneTogli: (params: operations['pianoVariazioneTogli']['parameters']['path'], options?: RequestOptions) =>
    request<operations['pianoVariazioneTogli']['responses'][200]['content']['application/json']>({ method: 'DELETE', path: fillPath('/api/piano/variazioni/{id}/proposte/{proposta}', params) }, options),
  /** Respinge la variazione, col motivo: il piano resta com'è. — POST /api/piano/variazioni/{id}/respingi */
  pianoVariazioneRespingi: (params: operations['pianoVariazioneRespingi']['parameters']['path'] & { body: NonNullable<operations['pianoVariazioneRespingi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['pianoVariazioneRespingi']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/piano/variazioni/{id}/respingi', params), body: params.body }, options),
};

export const rischiApi = {
  /** I rischi che chi legge vede: con `leggere` su `_rischi` tutti, se no quelli di cui è responsabile (del rischio o di
una sua misura). In ordine di codice. — GET /api/rischi */
  rischiElenco: (params: NonNullable<operations['rischiElenco']['parameters']['query']> = {}, options?: RequestOptions) =>
    request<operations['rischiElenco']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/rischi', query: { 'esercizio': params['esercizio'], 'albero': params['albero'], 'nodo': params['nodo'], 'lingua': params['lingua'] } }, options),
  /** Un rischio nuovo su un nodo aperto: dell'esercizio del nodo, col codice che segue. — POST /api/rischi */
  rischiCrea: (params: { body: NonNullable<operations['rischiCrea']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['rischiCrea']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/rischi', body: params.body }, options),
  /** La mappa dei rischi aperti di un esercizio (o di un suo albero): chi ha `leggere` su `_rischi`. — GET /api/rischi/mappa */
  rischiMappa: (params: NonNullable<operations['rischiMappa']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['rischiMappa']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/rischi/mappa', query: { 'esercizio': params['esercizio'], 'albero': params['albero'] } }, options),
  /** La matrice dei rischi; con `lingua`, le etichette in quella lingua. — GET /api/rischi/matrice */
  rischiMatrice: (params: NonNullable<operations['rischiMatrice']['parameters']['query']> = {}, options?: RequestOptions) =>
    request<operations['rischiMatrice']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/rischi/matrice', query: { 'lingua': params['lingua'] } }, options),
  /** Scrive la matrice dei rischi (gli amministratori). — PUT /api/rischi/matrice */
  rischiMatriceScrivi: (params: { body: NonNullable<operations['rischiMatriceScrivi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['rischiMatriceScrivi']['responses'][200]['content']['application/json']>({ method: 'PUT', path: '/api/rischi/matrice', body: params.body }, options),
  /** Cambia una misura: chi gestisce il rischio tutto, il responsabile della misura solo lo stato. Fatta, prende la data
di oggi; tornata indietro, la perde. — PATCH /api/rischi/misure/{id} */
  rischiMisuraModifica: (params: operations['rischiMisuraModifica']['parameters']['path'] & { body: NonNullable<operations['rischiMisuraModifica']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['rischiMisuraModifica']['responses'][200]['content']['application/json']>({ method: 'PATCH', path: fillPath('/api/rischi/misure/{id}', params), body: params.body }, options),
  /** Un rischio intero, con le misure e i riesami; con `lingua`, il titolo del nodo in quella lingua. — GET /api/rischi/{id} */
  rischiLeggi: (params: operations['rischiLeggi']['parameters']['path'] & NonNullable<operations['rischiLeggi']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['rischiLeggi']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/rischi/{id}', params), query: { 'lingua': params['lingua'] } }, options),
  /** Cambia un rischio aperto: titolo, descrizione, categoria, la valutazione inerente, il responsabile. — PATCH /api/rischi/{id} */
  rischiModifica: (params: operations['rischiModifica']['parameters']['path'] & { body: NonNullable<operations['rischiModifica']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['rischiModifica']['responses'][200]['content']['application/json']>({ method: 'PATCH', path: fillPath('/api/rischi/{id}', params), body: params.body }, options),
  /** Chiude un rischio, col motivo. — POST /api/rischi/{id}/chiudi */
  rischiChiudi: (params: operations['rischiChiudi']['parameters']['path'] & { body: NonNullable<operations['rischiChiudi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['rischiChiudi']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/rischi/{id}/chiudi', params), body: params.body }, options),
  /** Una misura di trattamento nuova, da fare. — POST /api/rischi/{id}/misure */
  rischiMisuraCrea: (params: operations['rischiMisuraCrea']['parameters']['path'] & { body: NonNullable<operations['rischiMisuraCrea']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['rischiMisuraCrea']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/rischi/{id}/misure', params), body: params.body }, options),
  /** Riapre un rischio chiuso, col motivo. — POST /api/rischi/{id}/riapri */
  rischiRiapri: (params: operations['rischiRiapri']['parameters']['path'] & { body: NonNullable<operations['rischiRiapri']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['rischiRiapri']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/rischi/{id}/riapri', params), body: params.body }, options),
  /** Un riesame: la valutazione residua, con la nota. Resta nella serie dei riesami. — POST /api/rischi/{id}/riesame */
  rischiRiesame: (params: operations['rischiRiesame']['parameters']['path'] & { body: NonNullable<operations['rischiRiesame']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['rischiRiesame']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/rischi/{id}/riesame', params), body: params.body }, options),
};

export const sdiApi = {
  /** Le configurazioni, l'installazione per prima. — GET /api/sdi/configurazioni */
  configurazioniSdi: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['configurazioniSdi']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/sdi/configurazioni' }, options),
  /** Crea o cambia la configurazione: il tipo, i parametri (solo quelli del tipo) e i segreti da cambiare. — PUT /api/sdi/configurazioni/{chiave} */
  salvaConfigurazioneSdi: (params: operations['salvaConfigurazioneSdi']['parameters']['path'] & { body: NonNullable<operations['salvaConfigurazioneSdi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['salvaConfigurazioneSdi']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/sdi/configurazioni/{chiave}', params), body: params.body }, options),
  /** Toglie la configurazione: le fatture della società vanno con quella dell'installazione. — DELETE /api/sdi/configurazioni/{chiave} */
  togliConfigurazioneSdi: (params: operations['togliConfigurazioneSdi']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/sdi/configurazioni/{chiave}', params) }, options),
  /** Prova il collegamento con l'intermediario configurato, senza mandare niente. — POST /api/sdi/configurazioni/{chiave}/prova */
  provaConfigurazioneSdi: (params: operations['provaConfigurazioneSdi']['parameters']['path'], options?: RequestOptions) =>
    request<operations['provaConfigurazioneSdi']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/sdi/configurazioni/{chiave}/prova', params) }, options),
  /** I tipi d'intermediario che si possono configurare. — GET /api/sdi/intermediari */
  tipiIntermediario: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['tipiIntermediario']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/sdi/intermediari' }, options),
};

export const societaApi = {
  /** Le società in cui lavora chi chiama (tutte per un amministratore), la predefinita per prima. — GET /api/societa */
  elencoSocieta: (params: Record<string, never> = {}, options?: RequestOptions) =>
    request<operations['elencoSocieta']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/societa' }, options),
  /** Crea una società o ne cambia i dati. La prima è la predefinita; sceglierne un'altra come predefinita la toglie a
quella di prima, mentre toglierla e basta non si può (ce n'è sempre una). — PUT /api/societa/{nome} */
  salvaSocieta: (params: operations['salvaSocieta']['parameters']['path'] & { body: NonNullable<operations['salvaSocieta']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['salvaSocieta']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/societa/{nome}', params), body: params.body }, options),
  /** Toglie una società che non ha più elementi (lo controlla il prodotto). La predefinita si toglie solo se è l'ultima. — DELETE /api/societa/{nome} */
  eliminaSocieta: (params: operations['eliminaSocieta']['parameters']['path'], options?: RequestOptions) =>
    request<void>({ method: 'DELETE', path: fillPath('/api/societa/{nome}', params) }, options),
};

export const standardApi = {
  /** Il catalogo degli standard; con `lingua`, le etichette e i titoli in quella lingua. — GET /api/standard/catalogo */
  standardCatalogo: (params: NonNullable<operations['standardCatalogo']['parameters']['query']> = {}, options?: RequestOptions) =>
    request<operations['standardCatalogo']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/standard/catalogo', query: { 'lingua': params['lingua'] } }, options),
  /** Scrive il catalogo (gli amministratori). — PUT /api/standard/catalogo */
  standardCatalogoScrivi: (params: { body: NonNullable<operations['standardCatalogoScrivi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['standardCatalogoScrivi']['responses'][200]['content']['application/json']>({ method: 'PUT', path: '/api/standard/catalogo', body: params.body }, options),
  /** Risponde a un requisito (o cambia la risposta, che torna da rivedere). Un quantitativo con un indicatore del piano
dell'esercizio o con l'inventario delle emissioni; un qualitativo con un testo; ogni requisito si omette col motivo. — PUT /api/standard/risposte */
  standardRispondi: (params: { body: NonNullable<operations['standardRispondi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['standardRispondi']['responses'][200]['content']['application/json']>({ method: 'PUT', path: '/api/standard/risposte', body: params.body }, options),
  /** Toglie una risposta: il requisito torna senza. — DELETE /api/standard/risposte/{id} */
  standardRispostaElimina: (params: operations['standardRispostaElimina']['parameters']['path'], options?: RequestOptions) =>
    request<operations['standardRispostaElimina']['responses'][200]['content']['application/json']>({ method: 'DELETE', path: fillPath('/api/standard/risposte/{id}', params) }, options),
  /** Approva una risposta (chi ha `promuovere` su `_standard`). — POST /api/standard/risposte/{id}/approva */
  standardRispostaApprova: (params: operations['standardRispostaApprova']['parameters']['path'], options?: RequestOptions) =>
    request<operations['standardRispostaApprova']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/standard/risposte/{id}/approva', params) }, options),
  /** Il prospetto di copertura di uno standard in un esercizio. — GET /api/standard/{standard}/prospetto */
  standardProspetto: (params: operations['standardProspetto']['parameters']['path'] & NonNullable<operations['standardProspetto']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['standardProspetto']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/standard/{standard}/prospetto', params), query: { 'esercizio': params['esercizio'], 'lingua': params['lingua'] } }, options),
};

export const storiaApi = {
  /** Gli elementi della collezione com'erano alla revisione `alla`, senza quelli già eliminati. — GET /api/storia/collezioni/{collezione} */
  storiaCollezioneAlla: (params: operations['storiaCollezioneAlla']['parameters']['path'] & NonNullable<operations['storiaCollezioneAlla']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['storiaCollezioneAlla']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/storia/collezioni/{collezione}', params), query: { 'alla': params['alla'] } }, options),
  /** Le revisioni di un elemento, dalla più recente. — GET /api/storia/elementi/{id} */
  storiaElemento: (params: operations['storiaElemento']['parameters']['path'], options?: RequestOptions) =>
    request<operations['storiaElemento']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/storia/elementi/{id}', params) }, options),
  /** L'elemento com'era alla revisione `alla`: lo stato dell'ultima riga fino a lì. 404 se non esisteva ancora o era
già stato eliminato. — GET /api/storia/elementi/{id}/stato */
  storiaElementoAlla: (params: operations['storiaElementoAlla']['parameters']['path'] & NonNullable<operations['storiaElementoAlla']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['storiaElementoAlla']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/storia/elementi/{id}/stato', params), query: { 'alla': params['alla'] } }, options),
  /** Le ultime revisioni, dalla più recente; con `nome`, solo quella col nome (una variazione). — GET /api/storia/revisioni */
  storiaRevisioni: (params: NonNullable<operations['storiaRevisioni']['parameters']['query']> = {}, options?: RequestOptions) =>
    request<operations['storiaRevisioni']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/storia/revisioni', query: { 'nome': params['nome'] } }, options),
  /** Cosa ha cambiato una revisione: le righe degli elementi che si possono leggere e, per un amministratore, le risorse. — GET /api/storia/revisioni/{id} */
  storiaRevisione: (params: operations['storiaRevisione']['parameters']['path'], options?: RequestOptions) =>
    request<operations['storiaRevisione']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/storia/revisioni/{id}', params) }, options),
  /** La storia di una risorsa della base (`utente`, `ruolo`, `gruppo`, `progetto`, `token`, `webhook`, `file`, `sorgente`) o del
modello (`collezione`, `flusso`, `cartelle`, `ordine_collezioni`), dalla più recente. Solo per un amministratore. — GET /api/storia/risorse/{risorsa}/{chiave} */
  storiaRisorsa: (params: operations['storiaRisorsa']['parameters']['path'], options?: RequestOptions) =>
    request<operations['storiaRisorsa']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/storia/risorse/{risorsa}/{chiave}', params) }, options),
};

export const valutazioneApi = {
  /** I modelli di scheda; con `lingua`, le etichette in quella lingua dove il modello le traduce. — GET /api/valutazione/modelli */
  valutazioneModelli: (params: NonNullable<operations['valutazioneModelli']['parameters']['query']> = {}, options?: RequestOptions) =>
    request<operations['valutazioneModelli']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/valutazione/modelli', query: { 'lingua': params['lingua'] } }, options),
  /** Scrive un modello di scheda (gli amministratori). — PUT /api/valutazione/modelli/{nome} */
  valutazioneModelloScrivi: (params: operations['valutazioneModelloScrivi']['parameters']['path'] & { body: NonNullable<operations['valutazioneModelloScrivi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['valutazioneModelloScrivi']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/valutazione/modelli/{nome}', params), body: params.body }, options),
  /** Le schede che chi legge vede: con `leggere` su `_valutazione` tutte, se no quelle dove è persona o valutatore. — GET /api/valutazione/schede */
  valutazioneSchede: (params: NonNullable<operations['valutazioneSchede']['parameters']['query']> = {}, options?: RequestOptions) =>
    request<operations['valutazioneSchede']['responses'][200]['content']['application/json']>({ method: 'GET', path: '/api/valutazione/schede', query: { 'esercizio': params['esercizio'], 'persona': params['persona'], 'lingua': params['lingua'] } }, options),
  /** Una scheda nuova, in bozza, per una persona in un esercizio, col suo valutatore. — POST /api/valutazione/schede */
  valutazioneSchedaCrea: (params: { body: NonNullable<operations['valutazioneSchedaCrea']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['valutazioneSchedaCrea']['responses'][200]['content']['application/json']>({ method: 'POST', path: '/api/valutazione/schede', body: params.body }, options),
  /** Una scheda intera, col conto; con `lingua`, le etichette del modello e i titoli dei nodi in quella lingua. — GET /api/valutazione/schede/{id} */
  valutazioneScheda: (params: operations['valutazioneScheda']['parameters']['path'] & NonNullable<operations['valutazioneScheda']['parameters']['query']>, options?: RequestOptions) =>
    request<operations['valutazioneScheda']['responses'][200]['content']['application/json']>({ method: 'GET', path: fillPath('/api/valutazione/schede/{id}', params), query: { 'lingua': params['lingua'] } }, options),
  /** Assegna la scheda (da bozza): con la parte degli obiettivi, ne vuole almeno uno. — POST /api/valutazione/schede/{id}/assegna */
  valutazioneAssegna: (params: operations['valutazioneAssegna']['parameters']['path'] & { body: NonNullable<operations['valutazioneAssegna']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['valutazioneAssegna']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/valutazione/schede/{id}/assegna', params), body: params.body }, options),
  /** La presa visione del valutato, col suo commento: la scheda valutata si chiude. — POST /api/valutazione/schede/{id}/chiudi */
  valutazioneChiudi: (params: operations['valutazioneChiudi']['parameters']['path'] & { body: NonNullable<operations['valutazioneChiudi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['valutazioneChiudi']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/valutazione/schede/{id}/chiudi', params), body: params.body }, options),
  /** Gli obiettivi della scheda, coi pesi, tutti insieme (in bozza): nodi aperti che portano indicatori, del piano
dell'esercizio della scheda. — PUT /api/valutazione/schede/{id}/obiettivi */
  valutazioneObiettivi: (params: operations['valutazioneObiettivi']['parameters']['path'] & { body: NonNullable<operations['valutazioneObiettivi']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['valutazioneObiettivi']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/valutazione/schede/{id}/obiettivi', params), body: params.body }, options),
  /** Riapre la scheda valutata, col motivo: torna assegnata, i raggiungimenti non sono più fissati. — POST /api/valutazione/schede/{id}/riapri */
  valutazioneRiapri: (params: operations['valutazioneRiapri']['parameters']['path'] & { body: NonNullable<operations['valutazioneRiapri']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['valutazioneRiapri']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/valutazione/schede/{id}/riapri', params), body: params.body }, options),
  /** Valuta la scheda (il valutatore, da assegnata): fissa i raggiungimenti e il punteggio; la nota è sua. — POST /api/valutazione/schede/{id}/valuta */
  valutazioneValuta: (params: operations['valutazioneValuta']['parameters']['path'] & { body: NonNullable<operations['valutazioneValuta']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['valutazioneValuta']['responses'][200]['content']['application/json']>({ method: 'POST', path: fillPath('/api/valutazione/schede/{id}/valuta', params), body: params.body }, options),
  /** I punteggi delle voci (il valutatore, a scheda assegnata): quelli dati si scrivono, gli altri restano; un punteggio
vuoto si toglie. — PUT /api/valutazione/schede/{id}/voci */
  valutazioneVoci: (params: operations['valutazioneVoci']['parameters']['path'] & { body: NonNullable<operations['valutazioneVoci']['requestBody']>['content']['application/json'] }, options?: RequestOptions) =>
    request<operations['valutazioneVoci']['responses'][200]['content']['application/json']>({ method: 'PUT', path: fillPath('/api/valutazione/schede/{id}/voci', params), body: params.body }, options),
};
