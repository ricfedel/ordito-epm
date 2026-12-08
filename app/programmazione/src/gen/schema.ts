// Generato da `nucleo gen`: non modificare a mano. Si rigenera dal contratto OpenAPI.
/* eslint-disable */
export interface paths {
    "/api/accesso/accedi-come/fine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Chiude la simulazione in corso: il suo token smette subito di valere. */
        post: operations["fineSimulazione"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/accesso/accedi-come/{utente}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Lavora come un'altra persona, per al più la durata dichiarata dall'installazione. */
        post: operations["accediCome"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/accesso/chi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Chi è entrato, coi ruoli calcolati qui: serve anche quando il token viene dall'identity provider, che i ruoli di
         *     qui non li conosce.
         */
        get: operations["chiSono"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/accesso/entrata": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Entra con utente e password. */
        post: operations["entrata"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/accesso/modo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Come si entra in questa installazione: la pagina d'accesso non offre ciò che non c'è. */
        get: operations["modo"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/accesso/password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cambia la propria password. Con l'identity provider le password si gestiscono là: una impostata qui sarebbe una
         *     porta che lo aggira.
         */
        post: operations["cambiaPassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/accesso/secondo-fattore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Il codice dell'Authenticator dopo la password: giusto, dà il token. Il primo codice giusto rende attiva
         *     l'associazione; un codice già accettato non vale una seconda volta, nemmeno nei suoi trenta secondi.
         */
        post: operations["confermaCodice"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/accesso/secondo-fattore/associazione": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * La chiave per l'app Authenticator, la prima volta. Chiederla di nuovo prima del primo codice giusto ne dà
         *     un'altra, che sostituisce la prima (chi ha chiuso la pagina a metà ricomincia); una chiave già attiva non si
         *     sostituisce con la sola password.
         */
        post: operations["associa"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/alberi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Gli alberi, di un esercizio o di un tipo. */
        get: operations["alberiElenco"];
        put?: never;
        /** Un albero nuovo, vuoto, per un tipo e un esercizio. */
        post: operations["alberiCrea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/alberi/nodi/{nodo}/chiudi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Chiude un nodo e il suo sottoalbero: restano, con i loro elementi, ma non si spostano e sotto non si aggiunge niente. */
        post: operations["alberiNodoChiudi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/alberi/nodi/{nodo}/sposta": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Sposta un nodo, col suo sottoalbero, sotto un altro padre o fra i suoi fratelli; le posizioni si ricalcolano. */
        post: operations["alberiNodoSposta"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/alberi/tipi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** I tipi d'albero; con `lingua`, le etichette in quella lingua dove il tipo le traduce. */
        get: operations["alberiTipi"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/alberi/tipi/{nome}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Scrive un tipo d'albero (gli amministratori). La scala si controlla sul modello di adesso. */
        put: operations["alberiTipoScrivi"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/alberi/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Un albero intero, con i titoli degli elementi, in una query; con `lingua`, i titoli in quella lingua. */
        get: operations["alberiLeggi"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/alberi/{id}/nodi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Un nodo nuovo, per un elemento che c'è già. */
        post: operations["alberiNodoCrea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/alberi/{id}/riporta": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Riporta l'albero in un esercizio nuovo: i nodi aperti, con gli stessi codici interni, ciascuno con un elemento nuovo
         *     che ha i campi che il tipo riporta. Le copie non sono legate all'anno prima.
         */
        post: operations["alberiRiporta"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/aspetto": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** L'aspetto del progetto: logo, nome, guscio, comandi, tema. Pubblico: la pagina d'accesso lo mostra prima dell'entrata. */
        get: operations["aspetto"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/aspetto/{file}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Un file dell'aspetto (il logo). Pubblico, come l'aspetto; solo le immagini della sua cartella. */
        get: operations["fileDellAspetto"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/assistente": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Se l'assistente è acceso, e se chi chiede lo può usare. */
        get: operations["assistenteStato"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/assistente/domanda": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Risponde a una domanda sull'esercizio, coi dati che chi chiede vede. */
        post: operations["assistenteDomanda"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/assistente/motivazione": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Propone la motivazione del consuntivo di un periodo: l'indicatore, il suo nodo e la sua storia di target e
         *     consuntivi. Niente si scrive: la proposta si rivede e si salva col valore.
         */
        post: operations["assistenteMotivazione"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/assistente/relazione": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Propone la bozza della relazione di un albero, dai raggiungimenti e dai valori. */
        post: operations["assistenteRelazione"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/assistente/requisito": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Propone il testo di un requisito di uno standard, dai dati dell'esercizio che chi chiede vede. */
        post: operations["assistenteRequisito"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/assistente/richieste": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le ultime richieste al modello (gli amministratori): chi, che cosa, su che cosa, quanto, con quale esito. */
        get: operations["assistenteRichieste"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/aggregati": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Una misura sugli elementi che chi guarda vede, intera o per gruppi (al più tre: il mese di un campo data, lo stato,
         *     un campo). I gruppi senza elementi non ci sono.
         */
        get: operations["aggregati"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/azioni/{azione}/esecuzioni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le ultime esecuzioni di un'azione pianificata, dalla più recente. */
        get: operations["esecuzioniPianificate"];
        put?: never;
        /** Esegue subito un'azione pianificata, senza aspettare il suo orario (per provarla). Non sposta il prossimo giro. */
        post: operations["eseguiPianificata"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/campi/{campo}/prossimo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Il codice che un elemento nuovo prenderebbe adesso, in un campo `progressivo`: una proposta per il modulo, che
         *     la creazione ricalcola se il campo arriva vuoto. In una collezione con un progetto, il progetto è obbligatorio.
         */
        get: operations["prossimoValore"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/campi/{campo}/usati": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * I valori già usati in un campo con `suggerimenti: usati`, fra gli elementi che chi chiama legge (nel progetto
         *     indicato, se c'è), in ordine alfabetico senza badare alle maiuscole.
         */
        get: operations["valoriUsati"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/colonne": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le colonne del kanban: una per stato del flusso o per scelta del campo, con le prime schede, il numero e il totale. */
        get: operations["colonne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/elementi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Gli elementi di una collezione, una pagina per volta. */
        get: operations["elenco"];
        /**
         * Crea o aggiorna un elemento riconosciuto dalla sua chiave naturale, in qualunque stato del flusso: l'importazione
         *     della storia (R-008). Rifatta con gli stessi dati non cambia niente; la storia la registra col motivo
         *     «importazione», chi e quando. Vuole il permesso `importare`; perimetro, valori e regole del prodotto come sempre.
         */
        put: operations["importaElemento"];
        /** Crea un elemento. I campi assenti prendono il valore predefinito del modello. */
        post: operations["crea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/eliminati": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Gli eliminati della collezione che chi chiama vede, dal più recente, al più `ELIMINATI_MASSIMI`. */
        get: operations["eliminati"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/esportazione": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Le righe dell'elenco in un file CSV, con le condizioni dell'elenco e il perimetro di chi chiama; oltre 20.000 righe
         *     si chiede di restringere.
         */
        get: operations["esporta"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/fatturapa": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Importa il file del fornitore (XML o `.p7m`): nel corpo così com'è, o come stringa JSON in base64. */
        post: operations["importaFatturaRicevuta"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/importazione": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Importa un file CSV nella collezione. Con `?prova=true` dice soltanto cosa farebbe. */
        post: operations["importa"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/ordine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Il nuovo ordine degli elementi di una collezione ordinabile. */
        put: operations["ordina"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/singleton": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** L'unico elemento di una collezione singleton; 404 se non è ancora stato creato. */
        get: operations["singleton"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/collezioni/{collezione}/viste": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le viste personali di chi chiama su una collezione, per nome. */
        get: operations["visteMie"];
        put?: never;
        /** Salva una vista personale nuova. Con un token ristretto o in «accedi come» non si salva. */
        post: operations["vistaCrea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/elementi/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Un elemento. */
        get: operations["leggi"];
        put?: never;
        post?: never;
        /**
         * Elimina un elemento. I collegamenti che lo indicano si tolgono; i blocchi di una pagina eliminata, se nessun
         *     altro li usa, se ne vanno con lei.
         */
        delete: operations["elimina"];
        options?: never;
        head?: never;
        /** Modifica un elemento: lo stato e i campi indicati. */
        patch: operations["modifica"];
        trace?: never;
    };
    "/api/elementi/{id}/azioni/{azione}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Esegue un'azione a comando sull'elemento: per chi può modificarlo. I campi impostati sono una modifica
         *     dell'elemento, con tutti i suoi controlli; poi le scritture dell'azione, nella stessa unità di lavoro.
         */
        post: operations["eseguiAzione"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/elementi/{id}/correzione-stato": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Corregge lo stato di un elemento che non è quello reale (R-011): lo porta a qualunque stato del flusso, senza
         *     transizione. Vuole il permesso `correggere` e un motivo; gli stati su cui il ruolo lavora restano il limite. Il
         *     registro la tiene come «correzione», con stato prima e dopo, motivo e chi.
         */
        post: operations["correggiStato"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/elementi/{id}/fatturapa": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Il file XML della fattura, da scaricare. Un dato che manca o non va (la partita IVA della società, il CAP del
         *     cliente, la natura di una riga) è un 400 sul suo campo.
         */
        get: operations["fatturaElettronica"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/elementi/{id}/ripristina": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Rimette un elemento eliminato con lo stesso id, i dati e lo stato che aveva, e i blocchi eliminati con lui. Un
         *     collegamento verso un elemento o un file che non c'è più si toglie, e la risposta lo dice; i controlli sono quelli
         *     della creazione.
         */
        post: operations["ripristina"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/elementi/{id}/sdi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Gli invii della fattura, dal più recente, per chi la legge. */
        get: operations["inviiSdi"];
        put?: never;
        /**
         * Manda allo SDI la fattura emessa, per chi può modificarla. La risposta è l'invio: `inviata`, o `errore` col
         *     messaggio dell'intermediario (e allora si riprova). I dati che mancano per l'XML sono un 400 coi campi.
         */
        post: operations["inviaSdi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/elementi/{id}/stampe/{stampa}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Il PDF della stampa `stampa` dell'elemento, per chi lo vede. Gli errori del modello (un campo che non c'è, una
         *     funzione sbagliata) tornano come regola, con la riga del modello.
         */
        get: operations["stampa"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/elementi/{id}/traduzioni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le traduzioni di un elemento, in tutte le lingue del modello. */
        get: operations["traduzioni"];
        /**
         * Scrive le traduzioni di un elemento nelle lingue che compaiono, ognuna per intero. Vuole quello che vuole la
         *     modifica dell'elemento: il permesso, il perimetro e le regole del prodotto (il calendario di un esercizio chiuso).
         */
        put: operations["scriviTraduzioni"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/elementi/{id}/transizioni/{transizione}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Esegue una transizione del flusso: l'elemento passa allo stato in cui la transizione porta, se parte dal suo. Il
         *     registro tiene chi l'ha eseguita, quando e con quale nota.
         */
        post: operations["transita"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/elementi/{id}/versioni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le versioni di un elemento, la più recente prima. */
        get: operations["versioni"];
        put?: never;
        /** Apre una versione di un elemento di una collezione versionata, o di un suo blocco. */
        post: operations["apriVersione"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/emissioni/catalogo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Il catalogo delle fonti; con `lingua`, le etichette in quella lingua. */
        get: operations["emissioniCatalogo"];
        /** Scrive il catalogo (gli amministratori). */
        put: operations["emissioniCatalogoScrivi"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/emissioni/dati/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Elimina un dato, a inventario aperto. */
        delete: operations["emissioniDatoElimina"];
        options?: never;
        head?: never;
        /** Corregge un dato, a inventario aperto. */
        patch: operations["emissioniDatoModifica"];
        trace?: never;
    };
    "/api/emissioni/inventari/{esercizio}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** L'inventario delle emissioni di un esercizio: i dati e i totali; con `lingua`, le etichette e i titoli tradotti. */
        get: operations["emissioniInventario"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/emissioni/inventari/{esercizio}/chiudi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Chiude l'inventario: i suoi dati non cambiano più, e i suoi totali si possono riportare nel piano. */
        post: operations["emissioniChiudi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/emissioni/inventari/{esercizio}/dati": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Un dato di attività nuovo, a inventario aperto. */
        post: operations["emissioniDatoCrea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/emissioni/inventari/{esercizio}/riapri": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Riapre l'inventario, col motivo. */
        post: operations["emissioniRiapri"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/emissioni/inventari/{esercizio}/riporta": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Riporta un totale dell'inventario chiuso nel piano: il consuntivo dell'indicatore annuale, in t CO2e. */
        post: operations["emissioniRiporta"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/estensioni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le estensioni compilate in questo eseguibile, che un modulo può richiedere. */
        get: operations["estensioni"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/eventi/{sorgente}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Riceve un evento firmato da una sorgente dichiarata. Non vuole un token: la firma è l'autenticazione. */
        post: operations["riceviEvento"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/file": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** L'archivio dei file, il più recente prima. */
        get: operations["archivio"];
        put?: never;
        /** Carica un file nell'archivio. */
        post: operations["carica"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/file/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** I metadati di un file. */
        get: operations["leggiFile"];
        /** Cambia i metadati di un file. */
        put: operations["modificaFile"];
        post?: never;
        /** Elimina un file; i campi che lo usano restano vuoti. */
        delete: operations["eliminaFile"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/file/{id}/contenuto": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Il contenuto di un file, se si chiede ridimensionato o convertito. È pubblico, come gli asset di Directus:
         *     il sito lo usa nelle `<img>`.
         */
        get: operations["contenuto"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/gruppi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** I gruppi di utenti. */
        get: operations["gruppi"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/gruppi/{nome}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Crea un gruppo o ne cambia l'etichetta. */
        put: operations["salvaGruppo"];
        post?: never;
        /** Elimina un gruppo: i suoi utenti restano, senza di lui. */
        delete: operations["eliminaGruppo"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/modello": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Il modello dei contenuti: cartelle, flussi, collezioni e campi. */
        get: operations["modello"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/modello/cartelle": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Le cartelle della barra, tutte insieme. Una cartella che qualche collezione usa non si toglie. */
        put: operations["salvaCartelle"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/modello/collezioni/{nome}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Crea una collezione o ne sostituisce la definizione. Con `?prova=true` dice soltanto gli effetti. */
        put: operations["salvaCollezione"];
        post?: never;
        /** Elimina una collezione e i suoi elementi. Non si può se un'altra collezione la usa (un collegamento, un blocco). */
        delete: operations["eliminaCollezione"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/modello/collezioni/{nome}/campi/{campo}/rinomina": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Rinomina un campo: nella definizione, nei dati, nelle versioni aperte, e dove altri lo nominano (i campi del suo
         *     gruppo, l'o2m che lo usa come inverso, i modelli di testo, le colonne della collezione e degli o2m che la mostrano in
         *     tabella, l'ordine della collezione e delle sue viste). Una colonna rinominata resta al suo posto (R-076).
         */
        post: operations["rinominaCampo"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/modello/flussi/{nome}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Crea un flusso o lo cambia. Uno stato che qualche elemento ha ancora non si toglie: prima li si sposta. */
        put: operations["salvaFlusso"];
        post?: never;
        /** Elimina un flusso che nessuna collezione usa. Tolto «pubblicazione», torna quello predefinito. */
        delete: operations["eliminaFlusso"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/modello/lingue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Scrive le lingue del modello e le traduzioni delle sue etichette (gli amministratori). */
        put: operations["salvaLingue"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/modello/ordine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** L'ordine delle collezioni nella barra. */
        put: operations["ordinaCollezioni"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/moduli": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** I moduli installati. */
        get: operations["moduli"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/moduli/{nome}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Installa un modulo, o lo aggiorna se c'è già. Con `?prova=true` dice soltanto gli effetti. */
        put: operations["installaModulo"];
        post?: never;
        /**
         * Toglie un modulo con le sue collezioni e i loro elementi; i permessi sulle sue collezioni lasciano i ruoli. Con
         *     `?prova=true` dice soltanto gli effetti.
         */
        delete: operations["togliModulo"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/persone": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le persone, per scegliere a chi assegnare qualcosa (il responsabile di un elemento). */
        get: operations["personeAssegnabili"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/alberi/{albero}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Tutti gli indicatori di un albero coi valori, nell'ordine dei nodi: la consuntivazione. */
        get: operations["pianoDellAlbero"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/alberi/{albero}/confronto": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Che cosa è cambiato nel piano di un albero fra le revisioni `da` e `a`. */
        get: operations["pianoConfronto"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/alberi/{albero}/forzature": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["pianoForzature"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/alberi/{albero}/raggiungimento": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Il raggiungimento del piano di adesso. */
        get: operations["pianoRaggiungimento"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/alberi/{albero}/relazione": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * La relazione: il piano all'ultima revisione dell'esercizio, coi consuntivi di adesso, il raggiungimento e le
         *     forzature.
         */
        get: operations["pianoRelazione"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/alberi/{albero}/revisioni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le revisioni che hanno toccato l'albero, dalla più recente. */
        get: operations["pianoRevisioni"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/alberi/{albero}/stato": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Il piano di un albero com'era subito dopo la revisione `alla`. */
        get: operations["pianoAllaRevisione"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/alberi/{albero}/variazioni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le variazioni del piano di un albero, dalla più recente. */
        get: operations["pianoVariazioni"];
        put?: never;
        /** Una variazione nuova, aperta e senza proposte, col numero che segue nell'albero. */
        post: operations["pianoVariazioneCrea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/forzature": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Propone una forzatura: il motivo è obbligatorio. Una proposta di prima sullo stesso nodo o indicatore è superata. */
        post: operations["pianoForzaturaProponi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/forzature/{id}/respingi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["pianoForzaturaRespingi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/forzature/{id}/valida": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["pianoForzaturaValida"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/indicatori/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Cambia la definizione di un indicatore. La periodicità cambia solo finché i valori sono vuoti. */
        patch: operations["pianoIndicatoreModifica"];
        trace?: never;
    };
    "/api/piano/indicatori/{id}/chiudi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Chiude un indicatore: resta coi suoi valori, ma non si scrive più e non si riporta. */
        post: operations["pianoIndicatoreChiudi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/indicatori/{id}/valori/{periodo}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Scrive target, consuntivo e motivazione di un periodo. Un valore riscritto torna in lavorazione; dove la scala non
         *     chiede validazione è validato, e un consuntivo fuori target vuole la motivazione.
         */
        put: operations["pianoValoreScrivi"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/indicatori/{id}/valori/{periodo}/{transizione}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Propone, valida o respinge il valore di un periodo, dove la scala chiede la validazione. */
        post: operations["pianoValoreTransita"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/nodi/{nodo}/indicatori": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Gli indicatori di un nodo, coi valori. */
        get: operations["pianoIndicatori"];
        put?: never;
        /** Un indicatore nuovo su un nodo, con un valore vuoto per periodo. */
        post: operations["pianoIndicatoreCrea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/nodi/{nodo}/peso": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Il peso di un nodo fra i fratelli, nel raggiungimento del padre. */
        put: operations["pianoNodoPeso"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/nodi/{nodo}/storia": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * La storia di un nodo: le revisioni che hanno toccato il nodo, il suo elemento, il peso, i suoi indicatori e i loro
         *     valori, ciascuna coi cambi.
         */
        get: operations["pianoStoriaDelNodo"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/riporta": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Gli indicatori aperti di un albero passano a quello dell'esercizio nuovo, sui nodi aperti con lo stesso codice
         *     interno che portano indicatori e non hanno già un indicatore con lo stesso codice. I valori nascono vuoti; la base
         *     è l'ultimo consuntivo, se c'è.
         */
        post: operations["pianoRiporta"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/variazioni/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["pianoVariazione"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Il nome e l'atto di una variazione aperta. */
        patch: operations["pianoVariazioneModifica"];
        trace?: never;
    };
    "/api/piano/variazioni/{id}/approva": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Approva la variazione: tutte le proposte in una revisione col nome e l'atto, o nessuna. */
        post: operations["pianoVariazioneApprova"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/variazioni/{id}/proposte": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Aggiunge una proposta in fondo; prima la prova con tutte le altre. */
        post: operations["pianoVariazioneProponi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/variazioni/{id}/proposte/{proposta}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Toglie una proposta; quelle che restano si provano ancora (una può nominare quella tolta). */
        delete: operations["pianoVariazioneTogli"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/piano/variazioni/{id}/respingi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Respinge la variazione, col motivo: il piano resta com'è. */
        post: operations["pianoVariazioneRespingi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/progetti": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** I progetti. */
        get: operations["elencoProgetti"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/progetti/{nome}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Crea un progetto o ne cambia l'etichetta. */
        put: operations["salvaProgetto"];
        post?: never;
        /**
         * Elimina un progetto: i suoi utenti restano, senza di lui. Gli elementi che portano il suo codice restano, e
         *     nessuno con l'ambito «progetto» li vede più.
         */
        delete: operations["eliminaProgetto"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ricerca": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Cerca in tutte le collezioni che il ruolo legge; quelle senza risultati non ci sono. */
        get: operations["cercaOvunque"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/rischi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * I rischi che chi legge vede: con `leggere` su `_rischi` tutti, se no quelli di cui è responsabile (del rischio o di
         *     una sua misura). In ordine di codice.
         */
        get: operations["rischiElenco"];
        put?: never;
        /** Un rischio nuovo su un nodo aperto: dell'esercizio del nodo, col codice che segue. */
        post: operations["rischiCrea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/rischi/mappa": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** La mappa dei rischi aperti di un esercizio (o di un suo albero): chi ha `leggere` su `_rischi`. */
        get: operations["rischiMappa"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/rischi/matrice": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** La matrice dei rischi; con `lingua`, le etichette in quella lingua. */
        get: operations["rischiMatrice"];
        /** Scrive la matrice dei rischi (gli amministratori). */
        put: operations["rischiMatriceScrivi"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/rischi/misure/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Cambia una misura: chi gestisce il rischio tutto, il responsabile della misura solo lo stato. Fatta, prende la data
         *     di oggi; tornata indietro, la perde.
         */
        patch: operations["rischiMisuraModifica"];
        trace?: never;
    };
    "/api/rischi/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Un rischio intero, con le misure e i riesami; con `lingua`, il titolo del nodo in quella lingua. */
        get: operations["rischiLeggi"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Cambia un rischio aperto: titolo, descrizione, categoria, la valutazione inerente, il responsabile. */
        patch: operations["rischiModifica"];
        trace?: never;
    };
    "/api/rischi/{id}/chiudi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Chiude un rischio, col motivo. */
        post: operations["rischiChiudi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/rischi/{id}/misure": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Una misura di trattamento nuova, da fare. */
        post: operations["rischiMisuraCrea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/rischi/{id}/riapri": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Riapre un rischio chiuso, col motivo. */
        post: operations["rischiRiapri"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/rischi/{id}/riesame": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Un riesame: la valutazione residua, con la nota. Resta nella serie dei riesami. */
        post: operations["rischiRiesame"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ruoli": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** I ruoli coi loro permessi. */
        get: operations["ruoli"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/ruoli/{nome}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["salvaRuolo"];
        post?: never;
        /** Elimina un ruolo che nessuno usa. */
        delete: operations["eliminaRuolo"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/salute": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Risponde se il server è su e il database risponde: per l'healthcheck dei contenitori. */
        get: operations["salute"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sdi/configurazioni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le configurazioni, l'installazione per prima. */
        get: operations["configurazioniSdi"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sdi/configurazioni/{chiave}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Crea o cambia la configurazione: il tipo, i parametri (solo quelli del tipo) e i segreti da cambiare. */
        put: operations["salvaConfigurazioneSdi"];
        post?: never;
        /** Toglie la configurazione: le fatture della società vanno con quella dell'installazione. */
        delete: operations["togliConfigurazioneSdi"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sdi/configurazioni/{chiave}/prova": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Prova il collegamento con l'intermediario configurato, senza mandare niente. */
        post: operations["provaConfigurazioneSdi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sdi/intermediari": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** I tipi d'intermediario che si possono configurare. */
        get: operations["tipiIntermediario"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sdi/ricevute": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Una ricevuta dall'intermediario della configurazione dell'installazione: aggiorna l'esito dell'invio del file.
         *     Senza il segreto giusto, 403; un file che non si conosce, o mandato con un'altra configurazione, 404.
         */
        post: operations["ricevutaSdi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sdi/ricevute/{societa}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Una ricevuta dall'intermediario configurato per la società (R-102). */
        post: operations["ricevutaSdiDellaSocieta"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/societa": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le società in cui lavora chi chiama (tutte per un amministratore), la predefinita per prima. */
        get: operations["elencoSocieta"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/societa/{nome}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Crea una società o ne cambia i dati. La prima è la predefinita; sceglierne un'altra come predefinita la toglie a
         *     quella di prima, mentre toglierla e basta non si può (ce n'è sempre una).
         */
        put: operations["salvaSocieta"];
        post?: never;
        /** Toglie una società che non ha più elementi (lo controlla il prodotto). La predefinita si toglie solo se è l'ultima. */
        delete: operations["eliminaSocieta"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sorgenti": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le sorgenti di eventi, senza i loro segreti. */
        get: operations["sorgenti"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sorgenti/{nome}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Crea una sorgente (col segreto del webhook che la manda) o la cambia. */
        put: operations["salvaSorgente"];
        post?: never;
        /** Elimina una sorgente e gli eventi ricevuti da lei. */
        delete: operations["eliminaSorgente"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sorgenti/{nome}/eventi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Gli ultimi eventi ricevuti da una sorgente, per vedere se arrivano. */
        get: operations["eventiRicevuti"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/standard/catalogo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Il catalogo degli standard; con `lingua`, le etichette e i titoli in quella lingua. */
        get: operations["standardCatalogo"];
        /** Scrive il catalogo (gli amministratori). */
        put: operations["standardCatalogoScrivi"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/standard/risposte": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Risponde a un requisito (o cambia la risposta, che torna da rivedere). Un quantitativo con un indicatore del piano
         *     dell'esercizio o con l'inventario delle emissioni; un qualitativo con un testo; ogni requisito si omette col motivo.
         */
        put: operations["standardRispondi"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/standard/risposte/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Toglie una risposta: il requisito torna senza. */
        delete: operations["standardRispostaElimina"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/standard/risposte/{id}/approva": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Approva una risposta (chi ha `promuovere` su `_standard`). */
        post: operations["standardRispostaApprova"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/standard/{standard}/prospetto": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Il prospetto di copertura di uno standard in un esercizio. */
        get: operations["standardProspetto"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/storia/collezioni/{collezione}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Gli elementi della collezione com'erano alla revisione `alla`, senza quelli già eliminati. */
        get: operations["storiaCollezioneAlla"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/storia/elementi/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le revisioni di un elemento, dalla più recente. */
        get: operations["storiaElemento"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/storia/elementi/{id}/stato": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * L'elemento com'era alla revisione `alla`: lo stato dell'ultima riga fino a lì. 404 se non esisteva ancora o era
         *     già stato eliminato.
         */
        get: operations["storiaElementoAlla"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/storia/revisioni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le ultime revisioni, dalla più recente; con `nome`, solo quella col nome (una variazione). */
        get: operations["storiaRevisioni"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/storia/revisioni/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Cosa ha cambiato una revisione: le righe degli elementi che si possono leggere e, per un amministratore, le risorse. */
        get: operations["storiaRevisione"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/storia/risorse/{risorsa}/{chiave}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * La storia di una risorsa della base (`utente`, `ruolo`, `gruppo`, `progetto`, `token`, `webhook`, `file`, `sorgente`) o del
         *     modello (`collezione`, `flusso`, `cartelle`, `ordine_collezioni`), dalla più recente. Solo per un amministratore.
         */
        get: operations["storiaRisorsa"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/titoli": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** I titoli di alcuni elementi, di qualunque collezione: per mostrare i collegamenti. */
        get: operations["titoli"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/token": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** I token, senza il loro testo. */
        get: operations["tokenElenco"];
        put?: never;
        /** Un token nuovo: il suo testo è nella risposta, e non si potrà rileggere. */
        post: operations["tokenCrea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/token/miei": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** I token di chi chiama, senza il loro testo: per vedere quando sono stati usati e revocarli. */
        get: operations["tokenMiei"];
        put?: never;
        /**
         * Crea un token per chi chiama (R-008), anche ristretto: agisce come lui, al più col suo ruolo, e scade entro un
         *     anno. Con un token ristretto o in «accedi come» non si crea.
         */
        post: operations["tokenCreaMio"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/token/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Revoca un token: da subito non apre più niente. L'amministratore revoca ogni token, un utente i propri; il token
         *     di un altro, per lui, non esiste. Con un token ristretto non si revoca niente.
         */
        delete: operations["tokenRevoca"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/utenti": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Gli utenti, anche i disattivati. */
        get: operations["utenti"];
        put?: never;
        /** Un utente nuovo. */
        post: operations["nuovoUtente"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/utenti/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Elimina un utente. Sé stessi no. */
        delete: operations["eliminaUtente"];
        options?: never;
        head?: never;
        /** Cambia nome, cognome, email, ruolo, gruppi, progetti o password di un utente. */
        patch: operations["modificaUtente"];
        trace?: never;
    };
    "/api/utenti/{id}/disattivazione": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Disattiva un utente: non entra più, i suoi token smettono di valere, resta autore di ciò che ha scritto. */
        post: operations["disattivaUtente"];
        /** Riattiva un utente, se il suo username non è stato preso nel frattempo. */
        delete: operations["riattivaUtente"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/utenti/{id}/secondo-fattore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Azzera l'Authenticator di un utente: al prossimo accesso lo associa di nuovo. */
        delete: operations["azzeraSecondoFattore"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/valutazione/modelli": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** I modelli di scheda; con `lingua`, le etichette in quella lingua dove il modello le traduce. */
        get: operations["valutazioneModelli"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/valutazione/modelli/{nome}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Scrive un modello di scheda (gli amministratori). */
        put: operations["valutazioneModelloScrivi"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/valutazione/schede": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le schede che chi legge vede: con `leggere` su `_valutazione` tutte, se no quelle dove è persona o valutatore. */
        get: operations["valutazioneSchede"];
        put?: never;
        /** Una scheda nuova, in bozza, per una persona in un esercizio, col suo valutatore. */
        post: operations["valutazioneSchedaCrea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/valutazione/schede/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Una scheda intera, col conto; con `lingua`, le etichette del modello e i titoli dei nodi in quella lingua. */
        get: operations["valutazioneScheda"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/valutazione/schede/{id}/assegna": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Assegna la scheda (da bozza): con la parte degli obiettivi, ne vuole almeno uno. */
        post: operations["valutazioneAssegna"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/valutazione/schede/{id}/chiudi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** La presa visione del valutato, col suo commento: la scheda valutata si chiude. */
        post: operations["valutazioneChiudi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/valutazione/schede/{id}/obiettivi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Gli obiettivi della scheda, coi pesi, tutti insieme (in bozza): nodi aperti che portano indicatori, del piano
         *     dell'esercizio della scheda.
         */
        put: operations["valutazioneObiettivi"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/valutazione/schede/{id}/riapri": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Riapre la scheda valutata, col motivo: torna assegnata, i raggiungimenti non sono più fissati. */
        post: operations["valutazioneRiapri"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/valutazione/schede/{id}/valuta": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Valuta la scheda (il valutatore, da assegnata): fissa i raggiungimenti e il punteggio; la nota è sua. */
        post: operations["valutazioneValuta"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/valutazione/schede/{id}/voci": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * I punteggi delle voci (il valutatore, a scheda assegnata): quelli dati si scrivono, gli altri restano; un punteggio
         *     vuoto si toglie.
         */
        put: operations["valutazioneVoci"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/variazioni": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Una variazione: più versioni promosse insieme in una sola revisione, con un nome e l'atto che la adotta. O tutte o
         *     nessuna; il permesso di promuovere vale per la collezione di ciascuna.
         */
        post: operations["variazione"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/versioni/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Una versione, con i dati dell'elemento come sarebbero dopo la promozione. */
        get: operations["leggiVersione"];
        put?: never;
        post?: never;
        /** Scarta una versione. */
        delete: operations["scartaVersione"];
        options?: never;
        head?: never;
        /** Cambia i campi di una versione aperta. I dati risultanti si controllano come quelli di un elemento. */
        patch: operations["aggiornaVersione"];
        trace?: never;
    };
    "/api/versioni/{id}/promuovi": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Promuove una versione: i suoi campi passano sull'elemento, e con lei le versioni con lo stesso nome dei blocchi
         *     dell'elemento. Serve il permesso di promuovere.
         */
        post: operations["promuovi"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/viste/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Rinomina una vista personale o ne cambia le condizioni. La vista di un altro, per chi chiama, non esiste. */
        put: operations["vistaAggiorna"];
        post?: never;
        /** Elimina una vista personale; gli elementi non cambiano. */
        delete: operations["vistaElimina"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/webhook": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** I webhook. */
        get: operations["webhookElenco"];
        put?: never;
        /** Un webhook nuovo, col suo segreto per la firma. */
        post: operations["webhookCrea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/webhook/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Cambia un webhook; il segreto resta. */
        put: operations["webhookModifica"];
        post?: never;
        /** Elimina un webhook, con le sue consegne. */
        delete: operations["webhookElimina"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/webhook/{id}/consegne": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Le ultime 50 consegne di un webhook, dalla più recente. */
        get: operations["webhookConsegne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/webhook/{id}/prova": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Manda al webhook un evento di prova (`ping`), per vedere se il destinatario risponde e verifica la firma. */
        post: operations["webhookProva"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** @description Il valore di un gruppo. */
        Aggregato: {
            /** @description Il primo raggruppamento (il mese, se chiesto), come testo; `null` per «senza valore» o senza raggruppamenti. */
            chiave?: string | null;
            /** @description Il secondo raggruppamento. */
            chiave2?: string | null;
            /** @description Il terzo raggruppamento. */
            chiave3?: string | null;
            /**
             * Format: int64
             * @description Quanti elementi nel gruppo.
             */
            righe: number;
            /**
             * Format: double
             * @description La misura; `null` se non ci sono valori da misurare.
             */
            valore?: number | null;
        };
        /** @description Un albero di un esercizio. */
        AlberoDiEsercizio: {
            /** Format: uuid */
            esercizio: string;
            /** Format: uuid */
            id: string;
            /**
             * Format: int64
             * @description I nodi, aperti e chiusi.
             */
            nodi: number;
            tipo: string;
        };
        /** @description Un albero intero, nell'ordine delle posizioni. */
        AlberoLetto: {
            albero: components["schemas"]["AlberoDiEsercizio"];
            nodi: components["schemas"]["NodoAlbero"][];
        };
        /**
         * @description Quali elementi vale il permesso: con un responsabile (`gruppo`, `propri`) o di un progetto (`progetto`).
         * @enum {string}
         */
        Ambito: "tutti" | "gruppo" | "propri" | "progetto" | "partecipanti";
        /** @enum {string} */
        Andamento: "crescente" | "decrescente" | "stabile";
        Apertura: {
            /** Format: date-time */
            scade: string;
            /** @description Il token della persona simulata, che porta la simulazione e chi la fa. */
            token: string;
        };
        /** @description L'aspetto del progetto; tutto facoltativo, e vuoto senza `ORDITO_ASPETTO`. */
        Aspetto: {
            /** @description In alto la voce aperta e, nella scheda di un elemento, il suo titolo. */
            briciole?: boolean;
            comandi?: components["schemas"]["AspettoComando"][];
            /** @description Le collezioni che mostrano il numero dei loro elementi accanto alla voce del menù, nel perimetro di chi guarda. */
            contatori?: string[];
            disposizione?: components["schemas"]["AspettoDisposizione"] | null;
            /** @description Il file del logo nella cartella dell'aspetto, servito da `GET /api/aspetto/{file}`. */
            logo?: string | null;
            /** @description Il logo si colora col colore del testo (vale sul tema chiaro e sullo scuro). */
            logoMaschera?: boolean;
            /** @description Sotto il logo nome e sottotitolo in maiuscolo spaziato, con una linea sotto («PS 360 • CUSTOMER HUB»). */
            marchioMaiuscolo?: boolean;
            /** @description Un testo in una fascia sotto la barra in alto («Prototipo»). */
            nastro?: string | null;
            /** @description Il nome breve del prodotto: «PS 360». */
            nome?: string | null;
            /** @description Accanto o sotto al nome: «Customer Hub». */
            sottotitolo?: string | null;
            tema?: components["schemas"]["AspettoTema"] | null;
            utente?: components["schemas"]["AspettoUtente"] | null;
        };
        /**
         * @description Che cosa fa un comando della barra in alto.
         * @enum {string}
         */
        AspettoAzione: "ricerca" | "tema" | "pagina" | "esterno" | "inattivo";
        AspettoComando: {
            azione: components["schemas"]["AspettoAzione"];
            etichetta: string;
            /** @description Il nome di un'icona dell'interfaccia (`cerca`, `avvisi`, `settings`…). */
            icona: string;
            indirizzo?: string | null;
            /** @description Lo vede solo l'amministratore (le impostazioni). */
            soloAmministratore?: boolean;
            /**
             * @description Il testo che compare passandoci sopra (per `inattivo`, perché non fa niente). Per `ricerca` è il testo di aiuto
             *     nel piede della finestra di ricerca rapida (le chiavi che si possono cercare).
             */
            suggerimento?: string | null;
        };
        /**
         * @description Dove sta il nome del prodotto e chi è entrato.
         * @enum {string}
         */
        AspettoDisposizione: "testata" | "laterale";
        /** @description I colori del prodotto: le variabili del foglio comune (`primario`, `sfondo`, `testo`…) col loro valore. */
        AspettoTema: {
            /** @description Il carattere del testo, come lo scrive CSS (`"Segoe UI", system-ui, sans-serif`). */
            carattere?: string | null;
            chiaro?: {
                [key: string]: string;
            };
            /** @description Con questo il prodotto ha il tema scuro, e il guscio l'interruttore. */
            scuro?: {
                [key: string]: string;
            } | null;
        };
        /**
         * @description Dove stanno l'utente entrato ed «Esci».
         * @enum {string}
         */
        AspettoUtente: "menu" | "testata";
        Associazione: {
            /** @description La chiave in Base32, per chi non può inquadrare il codice. */
            chiave: string;
            /** @description L'indirizzo `otpauth://` da mostrare come codice QR. */
            indirizzo: string;
        };
        /** @description La collezione e il suo campo m2o che punta alle righe collegate della linguetta. */
        Attraverso: {
            campo: string;
            collezione: string;
        };
        /** @description Un'azione della collezione. */
        AzioneDellaCollezione: {
            /** @description Il testo del pulsante o del registro. */
            etichetta: string;
            /** @description Gli elementi su cui lavora un'azione pianificata: una condizione come quelle delle regole (vuota, tutti). */
            filtro?: string | null;
            /**
             * @description Le collezioni che lo script legge per intero, in `elenchi.<collezione>` (R-101): per cercare un elemento che
             *     l'elemento non collega, come un conto per codice. Al più cinque, e ognuna fino a `ELENCO_MASSIMO` elementi.
             */
            legge?: string[];
            /** @description Il nome tecnico, unico nella collezione: minuscole, cifre e trattino basso. */
            nome: string;
            /**
             * @description L'orario di un'azione pianificata, in formato cron a cinque campi: `0 7 * * 1-5` (alle 7, dal lunedì al
             *     venerdì), nel fuso del server.
             */
            orario?: string | null;
            quando: components["schemas"]["Quando"];
            /** @description Lo script Rhai. */
            script: string;
            /** @description La transizione dopo cui parte, per `dopoLaTransizione`. */
            transizione?: string | null;
        };
        /** @description Che cosa può fare chi legge, adesso (fuori dal calendario, che decide alla scrittura). */
        AzioniPossibili: {
            assegna: boolean;
            chiudi: boolean;
            obiettivi: boolean;
            riapri: boolean;
            valuta: boolean;
            voci: boolean;
        };
        AzioniSulProspetto: {
            approvare: boolean;
            rispondere: boolean;
        };
        /** @description Che cosa può fare chi legge (fuori dal calendario, che decide alla scrittura). */
        AzioniSulRischio: {
            chiudi: boolean;
            misure: boolean;
            modificare: boolean;
            riapri: boolean;
            riesame: boolean;
        };
        AzioniSullInventario: {
            chiudere: boolean;
            correggere: boolean;
            riaprire: boolean;
            riportare: boolean;
            scrivere: boolean;
        };
        /**
         * Format: binary
         * @description Il contenuto di un file.
         */
        Binario: string;
        /** @enum {string} */
        CalcoloIndicatore: "rapporto" | "differenza";
        /**
         * @description Un cambio in una revisione: la parte, il campo, prima e dopo. `campo` è `nato` quando la parte nasce, e allora
         *     `dopo` dice quale (il codice del nodo, il titolo dell'elemento, il nome dell'indicatore).
         */
        CambioDelNodo: {
            campo: string;
            codice?: string | null;
            dopo: unknown;
            /**
             * Format: uuid
             * @description Per un indicatore o un valore: l'indicatore, col codice e il nome di adesso (o di quando c'era).
             */
            indicatore?: string | null;
            nome?: string | null;
            parte: components["schemas"]["ParteDelNodo"];
            /** Format: int32 */
            periodo?: number | null;
            prima: unknown;
        };
        /** @enum {string} */
        CambioNelPiano: "nato" | "chiuso" | "cambiato";
        CambioPassword: {
            nuova: string;
            vecchia: string;
        };
        Campo: {
            /** @description m2a: le collezioni ammesse. */
            ammesse?: string[];
            /** @description gruppo: aperto all'apertura della scheda. */
            aperto?: boolean | null;
            /**
             * @description Il calcolo che dà il valore (R-080): un'espressione di `ordito-espressioni` sui campi della collezione che stanno
             *     prima. Il server la valuta a ogni salvataggio (`calcolati.rs`) e il valore mandato da chi scrive si scarta.
             */
            calcolo?: string | null;
            /** @description ripetitore: i campi di una riga; m2m: i campi del collegamento. */
            campi?: components["schemas"]["Campo"][];
            /** @description m2o, m2m: la collezione collegata; o2m: quella che punta qui. */
            collezione?: string | null;
            /** @description o2m: i campi della collezione collegata che la scheda mostra in tabella (R-057). */
            colonne?: string[];
            /**
             * Format: int32
             * @description decimale, valuta: le cifre dopo la virgola (R-088), da 0 a 6; una valuta senza ne ha 2. Un valore con più
             *     decimali si rifiuta, un calcolo e un totale si arrotondano a queste con l'arrotondamento commerciale.
             */
            decimali?: number | null;
            /** @description valuta: il codice ISO della divisa, tre lettere maiuscole; se manca, EUR (R-050). */
            divisa?: string | null;
            etichetta: string;
            etichettaAggiungi?: string | null;
            /** @description gruppo: da dove vengono i suoi dati, come etichetta sul pannello (`TeamSystem`, `CRM`) (R-057). */
            fonte?: string | null;
            /** @description Il campo `gruppo` in cui la scheda mostra questo. */
            gruppo?: string | null;
            /**
             * @description o2m: le righe si scrivono dentro la scheda del documento e si salvano con lui, in una transazione (R-089);
             *     senza, la scheda le elenca e ognuna si apre a parte.
             */
            inLinea?: boolean;
            /** @description o2m: il campo m2o della collezione che punta qui. */
            inverso?: string | null;
            larghezza?: components["schemas"]["Larghezza"] | null;
            /** Format: double */
            massimo?: number | null;
            /** Format: double */
            minimo?: number | null;
            /** @description Come si mostra un elemento collegato o una riga: `{{nome}} ({{comune.nome}})`. */
            modello?: string | null;
            nascosto?: boolean;
            nome: string;
            nota?: string | null;
            obbligatorio?: boolean;
            predefinito?: unknown;
            /**
             * @description Il prefisso fisso dei codici di un progressivo (R-071), al posto del prefisso più usato: `{anno}` diventa l'anno
             *     in corso sul server (`RIL-{anno}-` → `RIL-2026-001`). Contano solo i codici col prefisso seguito da sole cifre.
             */
            prefisso?: string | null;
            /**
             * @description Un codice che il server assegna se alla creazione è vuoto (R-037): il successivo libero nel progetto, col
             *     prefisso dei codici che ci sono (`R-` se non ce ne sono) o col `prefisso`, se c'è, e almeno tre cifre. Solo sui
             *     campi stringa univoci.
             */
            progressivo?: boolean;
            scelte?: components["schemas"]["Scelta"][];
            /**
             * @description Il valore lo scrive solo un amministratore (R-057): i dati che arrivano da un altro sistema. La scheda mostra il
             *     lucchetto.
             */
            solaLettura?: boolean;
            /**
             * @description Il campo non compare nel modulo di un elemento nuovo e, se ha un valore, si legge e basta (R-037): i dati
             *     arrivati da un'importazione.
             */
            soloSeValorizzato?: boolean;
            suggerimenti?: components["schemas"]["Suggerimenti"] | null;
            /** @description avviso: il testo. */
            testo?: string | null;
            tipo: components["schemas"]["TipoCampo"];
            /**
             * @description Il valore si scrive in ogni lingua del modello (R-134): quello della principale nella colonna, gli altri in
             *     `traduzione`. Solo per i campi di testo.
             */
            traducibile?: boolean;
            /** @description Nessun altro elemento della collezione ha lo stesso valore. */
            univoco?: boolean;
            /**
             * @description Nessun altro elemento dello stesso progetto ha lo stesso valore (il codice R-012 di una richiesta): vuole il
             *     progetto della collezione in un suo campo, o in un collegamento diretto all'elemento che lo porta (R-008).
             */
            univocoNelProgetto?: boolean;
        };
        /** @description Un campo cambiato fra due revisioni; per un target, anche il periodo. */
        CampoDelPiano: {
            campo: string;
            dopo: unknown;
            /** Format: int32 */
            periodo?: number | null;
            prima: unknown;
        };
        CampoTolto: {
            nome: string;
            /**
             * Format: int64
             * @description Gli elementi che hanno un valore in quel campo e lo perdono.
             */
            valori: number;
        };
        Cartella: {
            etichetta: string;
            icona: string;
            nome: string;
            /** Format: int32 */
            ordine: number;
        };
        /** @description Il catalogo degli standard. */
        CatalogoDegliStandard: {
            standard: components["schemas"]["StandardDiRendicontazione"][];
        };
        /** @description Il catalogo delle fonti di emissione. */
        CatalogoDelleEmissioni: {
            fonti: components["schemas"]["FonteDiEmissione"][];
        };
        CategoriaDiRischio: {
            codice: string;
            etichetta: string;
            traduzioni?: {
                [key: string]: string;
            };
        };
        CellaDellaMappa: {
            /** Format: int64 */
            attuali: number;
            /** Format: int32 */
            impatto: number;
            /** Format: int64 */
            inerenti: number;
            livello: string;
            /** Format: int32 */
            probabilita: number;
            /** Format: int32 */
            punteggio: number;
        };
        /** @description Chi è entrato, col ruolo e i suoi permessi: l'interfaccia accende e spegne i comandi da qui. */
        ChiSono: {
            /** Format: uuid */
            id: string;
            nome: string;
            /** @description Il ruolo della base e quelli del prodotto, gli stessi che il token porta in `realm_access.roles`. */
            ruoli: string[];
            ruolo: components["schemas"]["Ruolo"];
            /** @description «Accedi come»: lo username di chi c'è davvero. */
            simulatoDa?: string | null;
            /** @description La società in cui lavora (R-097); nessuna senza società, o per un amministratore che le vede tutte. */
            societa?: string | null;
            /** @description Le società fra cui può scegliere. Facoltativo nel contratto: un client che non lo conosce lo ignora. */
            societaAmmesse?: string[];
            username: string;
        };
        CodiceDelSecondoFattore: {
            codice: string;
            passaggio: string;
        };
        /** @description Un collegamento in fondo al riquadro («Apri agenda»). */
        CollegamentoRiquadro: {
            etichetta: string;
            indirizzo: string;
        };
        Collezione: {
            /**
             * @description Le azioni della collezione (R-091): script Rhai che partono prima di salvare, dopo una transizione o a comando
             *     (`azioni.rs`).
             */
            azioni?: components["schemas"]["AzioneDellaCollezione"][];
            campi: components["schemas"]["Campo"][];
            cartella?: string | null;
            /** @description I campi che l'elenco mostra in colonna, dopo il titolo. */
            colonne?: string[];
            /**
             * @description Gli elementi hanno uno stato, quello del flusso «pubblicazione» (bozza, pubblicato, archiviato). Per un
             *     altro flusso si dichiara `flusso`.
             */
            conStato?: boolean;
            /** @description Il cruscotto da mostrare in testa all'elenco (R-058). */
            cruscotto?: string | null;
            /**
             * @description I campi persona di chi non vede gli elementi, con qualunque ambito (non gli amministratori), scritti come i
             *     partecipanti (R-079).
             */
            esclusi?: string[];
            etichetta: string;
            /**
             * @description Gli elementi sono fatture per la fattura elettronica (R-099): `GET /elementi/{id}/fatturapa` ne fa l'XML,
             *     leggendo i campi coi nomi del modulo `vendite` (`fatturapa.rs`).
             */
            fatturaElettronica?: boolean;
            /**
             * @description Gli elementi sono fatture ricevute (R-101): `POST /collezioni/{c}/fatturapa` ne crea dal file XML del fornitore,
             *     coi campi del modulo `contabilita` (`fatturapa.rs`).
             */
            fattureRicevute?: boolean;
            /** @description Il flusso degli stati degli elementi (`flussi.rs`), per nome. Con `conStato` e senza questo, «pubblicazione». */
            flusso?: string | null;
            icona: string;
            /**
             * @description Gli indici della collezione (R-103), per le collezioni pesanti: ognuno è l'elenco dei campi (al più tre) su cui
             *     filtrare per intervalli, ordinare o raggruppare in fretta (`[["conto", "data"]]`); col `-` davanti un campo sta
             *     nell'indice in ordine decrescente, per l'elenco ordinato così (`"-data"`, R-105). Il motore li crea e li toglie
             *     seguendo il modello (`indici.rs`). Al più cinque.
             */
            indici?: string[][];
            /** @description Come si mostra un elemento: `{{titolo}}`. */
            modello?: string | null;
            nascosta?: boolean;
            nome: string;
            nota?: string | null;
            /**
             * @description L'ordine in cui si mostrano le righe collegate (un campo o2m che punta qui), come l'`ordina` delle viste:
             *     `ordine_tappa`, `-data`. Senza, quello dell'elenco.
             */
            ordina?: string | null;
            /** @description Gli elementi hanno un ordine scelto dalla redazione. */
            ordinabile?: boolean;
            /**
             * @description I campi persona di chi partecipa agli elementi (R-079), anche attraverso collegamenti m2o (`cliente.team`): con
             *     l'ambito «partecipanti» si vede un elemento se si compare in uno di questi o se ne è il responsabile.
             */
            partecipanti?: string[];
            /**
             * @description Ogni elemento è di una società (R-097): quella in cui lavora chi lo crea. Ciascuno vede e tocca solo quelli
             *     della sua; senza, gli elementi sono comuni a tutte (le anagrafiche).
             */
            perSocieta?: boolean;
            /**
             * @description Dove il sito pubblico mostra un elemento, per l'anteprima: `/scuole/interventi/{{slug}}`. Senza, l'anteprima
             *     apre la home del sito.
             */
            percorso?: string | null;
            /**
             * @description Il progetto degli elementi, per l'ambito «progetto» dei permessi: il nome di un campo testo o scelta che porta il
             *     codice del progetto, o di un campo m2o verso una collezione che ha a sua volta il progetto (le domande di una
             *     richiesta hanno quello della richiesta). Senza, chi ha l'ambito «progetto» non vede niente della collezione.
             */
            progetto?: string | null;
            /**
             * @description Gli elementi hanno un responsabile (all'inizio chi li crea): l'ambito dei permessi («propri», «gruppo») guarda
             *     lui.
             */
            proprietario?: boolean;
            /**
             * @description Le regole della collezione (R-090): quello che il cliente vuole sui suoi dati, scritto nel linguaggio delle
             *     condizioni e controllato dal server a ogni scrittura (`regole.rs`), senza ricompilare.
             */
            regole?: components["schemas"]["RegolaDellaCollezione"][];
            scheda?: components["schemas"]["Scheda"] | null;
            /** @description Un solo elemento, come le impostazioni. */
            singleton?: boolean;
            singolare?: string | null;
            /** @description Le stampe della collezione (R-095): modelli Typst che fanno il PDF di un elemento (`stampe.rs`). */
            stampe?: components["schemas"]["StampaDellaCollezione"][];
            /** @description Le modifiche si possono proporre in una versione. */
            versionata?: boolean;
            /** @description Le viste dell'elenco: filtri con un nome, come «Da fare» o «Scadute». */
            viste?: components["schemas"]["Vista"][];
        };
        CollezioneCambiata: {
            effetti: components["schemas"]["EffettiModifica"];
            nome: string;
        };
        CollezioneTolta: {
            /**
             * Format: int64
             * @description Gli elementi che se ne vanno con lei.
             */
            elementi: number;
            nome: string;
        };
        /** @description Una colonna del kanban. */
        Colonna: {
            /** @description Le schede della pagina chiesta, nell'ordine dell'elenco. */
            righe: components["schemas"]["Elemento"][];
            /** Format: int64 */
            righeTotali: number;
            /**
             * Format: double
             * @description Il totale del campo chiesto sui valori numerici; `null` senza totale o senza valori.
             */
            totale?: number | null;
            /** @description Lo stato o il valore del campo come testo; `null` per «Senza valore». */
            valore?: string | null;
        };
        ColonnaImportata: {
            /** @description Il campo in cui va; null se la colonna si ignora. */
            campo?: string | null;
            intestazione: string;
        };
        /** @description Una colonna della tabella aggregata: una misura, o il rapporto fra due, con la barra se è una quota. */
        ColonnaRiquadro: {
            /** @description Con la barra (le quote). */
            barra?: boolean;
            etichetta: string;
            misura: components["schemas"]["MisuraRiquadro"];
            /** @description Invece del numero, il valore di questo campo con la misura più alta nel gruppo («competitor principale»). */
            principale?: string | null;
            rapporto?: components["schemas"]["MisuraRiquadro"] | null;
        };
        /** @description Un comando del cruscotto: un collegamento a una pagina, o l'esportazione di una vista. */
        ComandoCruscotto: {
            /** @description Esporta in CSV questa collezione, con la `vista`. */
            esporta?: string | null;
            etichetta: string;
            icona?: string | null;
            /** @description La pagina da aprire (`/contenuti/azioni/nuovo`). */
            indirizzo?: string | null;
            /** @description Il comando principale, in evidenza. */
            primario?: boolean;
            vista?: string | null;
        };
        /** @description Una configurazione come la vede l'amministratore: senza i segreti. */
        ConfigurazioneSdi: {
            /** Format: date-time */
            aggiornataIl: string;
            /** @description `installazione`, o il nome della società. */
            chiave: string;
            /** @description Il percorso a cui l'intermediario manda le ricevute. */
            indirizzoRicevute: string;
            intermediario: string;
            parametri: {
                [key: string]: unknown;
            };
            /** @description I segreti che hanno un valore. */
            segretiImpostati: string[];
            /** @description Il segreto delle ricevute appena generato: c'è solo nella risposta che lo genera. */
            segretoRicevuteNuovo?: string | null;
        };
        /** @description Che cosa è cambiato nel piano fra due revisioni. */
        ConfrontoDelPiano: {
            /** Format: int64 */
            a: number;
            /** Format: int64 */
            da: number;
            indicatori: components["schemas"]["IndicatoreNelConfronto"][];
            nodi: components["schemas"]["NodoNelConfronto"][];
        };
        Consegna: {
            /** Format: date-time */
            consegnataIl?: string | null;
            /** Format: date-time */
            creataIl: string;
            /** @description Lo stato HTTP della risposta, o l'errore della connessione. */
            esito?: string | null;
            evento: {
                [key: string]: unknown;
            };
            /** Format: int64 */
            id: number;
            /**
             * Format: date-time
             * @description Quando si riprova; nessuno se è consegnata o se i tentativi sono finiti.
             */
            prossimoIl?: string | null;
            /** Format: int32 */
            tentativi: number;
        };
        ContenutoIniziale: {
            collezione: string;
            dati: {
                [key: string]: unknown;
            };
        };
        /**
         * @description Il contesto nelle briciole: si contano gli elementi di `collezione` per `campo` nel perimetro di chi guarda; se i
         *     valori sono uno o due si mostrano quelli («Nord-Ovest»), altrimenti `altrimenti` («tutto il portafoglio»).
         */
        ContestoCruscotto: {
            altrimenti: string;
            campo: string;
            collezione: string;
        };
        ContiDelProspetto: {
            /** Format: int64 */
            approvati: number;
            /** Format: int64 */
            coperti: number;
            /**
             * Format: double
             * @description I requisiti obbligatori coperti od omessi, in percentuale.
             */
            copertura: number;
            /** Format: int64 */
            mancanti: number;
            /** Format: int64 */
            obbligatori: number;
            /** Format: int64 */
            omessi: number;
            /** Format: int64 */
            requisiti: number;
            /** Format: int64 */
            senzaValore: number;
        };
        ContoPerLivello: {
            /** Format: int64 */
            attuali: number;
            /** Format: int64 */
            inerenti: number;
            livello: string;
        };
        /**
         * @description Come è coperto un requisito.
         * @enum {string}
         */
        Copertura: "coperto" | "omesso" | "senza_valore" | "mancante" | "non_richiesto";
        CorpoDellaTransizione: {
            /** @description Per chiudere: il commento del valutato. */
            commento?: string | null;
            /** @description Per riaprire: obbligatorio. */
            motivo?: string | null;
            /** @description Per valutare: la nota del valutatore. */
            nota?: string | null;
        };
        CorrezioneDiStato: {
            /** @description Perché lo stato non era quello reale. Obbligatorio: resta nel registro. */
            motivo: string;
            /** @description Lo stato giusto: uno qualunque del flusso, diverso da quello attuale. */
            stato: string;
        };
        Credenziali: {
            password: string;
            username: string;
        };
        Cruscotto: {
            /** @description La cartella del menù; senza, il cruscotto non ha una voce (sta in testa a una collezione). */
            cartella?: string | null;
            /** @description I comandi in alto a destra. */
            comandi?: components["schemas"]["ComandoCruscotto"][];
            contesto?: components["schemas"]["ContestoCruscotto"] | null;
            etichetta: string;
            icona: string;
            nome: string;
            /** @description La prima pagina dopo l'accesso, al posto delle viste in evidenza. */
            prima?: boolean;
            riquadri?: components["schemas"]["Riquadro"][];
            /** @description La frase sotto il titolo. */
            testo?: string | null;
            /** @description Il titolo in pagina («Cockpit commerciale»); senza, l'etichetta, che resta la voce del menù. */
            titolo?: string | null;
        };
        DatiSorgente: {
            attiva?: boolean;
            etichetta: string;
            /** @description Il segreto del webhook che manda gli eventi; vuoto per lasciare quello di prima. */
            segreto?: string | null;
        };
        DatiWebhook: {
            attivo?: boolean;
            collezioni?: string[];
            eventi: string[];
            nome: string;
            /** @description `http://` o `https://`. */
            url: string;
        };
        /** @description Un dato di attività con le sue emissioni. */
        DatoDiAttivita: {
            /**
             * Format: double
             * @description Il fattore dell'anno; senza, se la fonte non ne ha uno per quell'anno.
             */
            fattore?: number | null;
            fonte: string;
            /** Format: uuid */
            id: string;
            /**
             * Format: double
             * @description kg CO2e.
             */
            kgCo2e?: number | null;
            /** Format: int32 */
            mese?: number | null;
            nota?: string | null;
            /** Format: double */
            quantita: number;
            /** Format: uuid */
            struttura?: string | null;
        };
        DomandaAllAssistente: {
            domanda: string;
            /** Format: uuid */
            esercizio: string;
            lingua?: string | null;
        };
        /**
         * @description Che fare di una riga il cui elemento c'è già.
         * @enum {string}
         */
        Duplicati: "salta" | "aggiorna";
        /** @description Che cosa fa un'installazione, un aggiornamento o una rimozione: con `?prova=true` solo questo. */
        EffettiDelModulo: {
            applicata: boolean;
            cambiate: components["schemas"]["CollezioneCambiata"][];
            /** @description Gli elementi che nascono coi contenuti iniziali. */
            contenuti: number;
            nuove: string[];
            operazione: components["schemas"]["Operazione"];
            /** @description I flussi BPMN che il modulo installa (o, togliendolo, spegne). */
            processi: string[];
            /** @description I ruoli i cui permessi cambiano. */
            ruoli: string[];
            tolte: components["schemas"]["CollezioneTolta"][];
            versionePrima?: string | null;
        };
        EffettiModifica: {
            /** @description Falso se era una prova. */
            applicata: boolean;
            campiTolti: components["schemas"]["CampoTolto"][];
            /**
             * Format: int64
             * @description Gli elementi della collezione.
             */
            elementi: number;
            /** @description Qualche esempio: «Liceo Volta — codice: Campo obbligatorio». */
            esempi: string[];
            /**
             * Format: int64
             * @description Gli elementi in cui un calcolo non si valuta: il campo resta vuoto. Gli esempi sono fra `esempi`.
             */
            nonCalcolabili?: number;
            /**
             * Format: int64
             * @description Gli elementi che con la definizione nuova non passano più la validazione.
             */
            nonValidi: number;
            /**
             * Format: int64
             * @description Gli elementi in cui un calcolo nuovo o cambiato dà un valore diverso da quello che hanno. Facoltativo nel
             *     contratto (R-080): il server lo manda sempre, un client che non lo conosce lo ignora.
             */
            ricalcolati?: number;
            /**
             * Format: int64
             * @description R-097: gli elementi che prendono la società predefinita (la collezione diventa per società) o che la perdono
             *     (torna comune). Facoltativo nel contratto, come `ricalcolati`.
             */
            societaCambiate?: number;
            /** @description Con un altro flusso, gli stati degli elementi che cambiano. */
            statiCambiati: components["schemas"]["StatoCambiato"][];
        };
        Elemento: {
            collezione: string;
            /** Format: date-time */
            creatoIl: string;
            /** @description I valori dei campi, per nome. I campi senza valore proprio (gruppo, avviso, o2m) non ci sono. */
            dati: {
                [key: string]: unknown;
            };
            /** Format: uuid */
            id: string;
            modificatoDa?: string | null;
            /** Format: date-time */
            modificatoIl: string;
            /**
             * Format: int32
             * @description Solo nelle collezioni `ordinabile`.
             */
            ordine?: number | null;
            /**
             * @description I nomi delle persone dei campi «Persona» e «Persone», per id (R-079): anche le disattivate. Un id che manca è
             *     un utente eliminato.
             */
            persone?: {
                [key: string]: string;
            };
            /**
             * Format: uuid
             * @description Il responsabile, nelle collezioni `proprietario`.
             */
            proprietario?: string | null;
            proprietarioNome?: string | null;
            /** @description Lo stato nel flusso della collezione; solo nelle collezioni che ne hanno uno. */
            stato?: string | null;
            /** @description Il modello della collezione applicato all'elemento. */
            titolo: string;
            /**
             * Format: int64
             * @description Le versioni non ancora promosse.
             */
            versioniAperte: number;
        };
        /** @description Un elemento com'era a una revisione. */
        ElementoAllaRevisione: {
            collezione: string;
            dati: {
                [key: string]: unknown;
            };
            /** Format: uuid */
            elemento: string;
            /**
             * Format: int64
             * @description La revisione dell'ultima modifica fino a quella chiesta.
             */
            revisione: number;
            stato?: string | null;
        };
        /** @description Un elemento eliminato, come lo ricorda il registro. */
        ElementoEliminato: {
            /** @description Il nome di chi l'ha eliminato, com'era quel giorno. */
            eliminatoDa: string;
            /** Format: date-time */
            eliminatoIl: string;
            /** Format: uuid */
            id: string;
            /** @description Con «accedi come», chi c'era davvero. */
            simulatoDa?: string | null;
            /** @description Il titolo calcolato dai dati che aveva. */
            titolo: string;
        };
        /**
         * @description Un elemento da importare (R-008): si riconosce dai campi `chiave` (progetto e codice di una richiesta), nasce o
         *     si aggiorna con questi `dati` (tutti: quelli che mancano restano vuoti), nello `stato` chiesto.
         */
        ElementoImportato: {
            /** @description I campi che insieme riconoscono l'elemento; i loro valori stanno in `dati`. */
            chiave: string[];
            dati: {
                [key: string]: unknown;
            };
            /** @description La nota nella storia; senza, «Importata». */
            nota?: string | null;
            /**
             * Format: uuid
             * @description Nelle collezioni `proprietario`; senza, chi importa (per chi nasce).
             */
            proprietario?: string | null;
            /** @description Uno stato qualunque del flusso; senza, l'iniziale per chi nasce e quello che ha per chi c'è già. */
            stato?: string | null;
        };
        /** @description L'elemento tornato, e i campi in cui si è tolto un collegamento verso un elemento o un file che non c'è più. */
        ElementoRipristinato: {
            elemento: components["schemas"]["Elemento"];
            tolti: string[];
        };
        /** @description L'esito dell'entrata: il token, oppure (col secondo fattore) il passaggio per il codice. */
        Entrata: {
            /** @description Col secondo fattore: l'Authenticator non è ancora associato, si mostra prima il codice QR. */
            daAssociare: boolean;
            /** @description Col secondo fattore: vale cinque minuti, e apre solo l'associazione e la conferma del codice. */
            passaggio?: string | null;
            passwordDaCambiare: boolean;
            token?: string | null;
        };
        /** @description Un giro di un'azione pianificata. */
        Esecuzione: {
            /** Format: int32 */
            elementi: number;
            /** Format: int32 */
            errori: number;
            esito?: string | null;
            /** Format: date-time */
            finitaIl?: string | null;
            /** Format: int64 */
            id: number;
            /** Format: date-time */
            iniziataIl: string;
            /** @description `orario` o `a mano`. */
            origine: string;
        };
        EsitoElementoImportato: {
            /** @description Vero se l'elemento non c'era. */
            creato: boolean;
            elemento: components["schemas"]["Elemento"];
        };
        EsitoImportazione: {
            aggiornate: number;
            /** @description Falso se era una prova. */
            applicata: boolean;
            colonne: components["schemas"]["ColonnaImportata"][];
            nuove: number;
            /** @description I problemi delle righe scartate (i primi 200). */
            problemi: components["schemas"]["ProblemaDiRiga"][];
            /** @description Le righe di dati del file. */
            righe: number;
            /** @description Le righe di elementi che c'erano già, lasciati com'erano. */
            saltate: number;
            /** @description Le righe con un problema, che non entrano. */
            scartate: number;
            /** @description Il separatore riconosciuto. */
            separatore: string;
        };
        EsitoRicezione: {
            /** @description Falso se la consegna era già stata ricevuta. */
            nuovo: boolean;
        };
        /**
         * @description I campi e le azioni che un modulo aggiunge a una collezione di un altro modulo (R-107), come i riferimenti all'ordine
         *     sulle righe dei DDT. I nomi non devono esserci già.
         */
        EstensioneDellaCollezione: {
            azioni?: components["schemas"]["AzioneDellaCollezione"][];
            campi?: components["schemas"]["Campo"][];
            collezione: string;
        };
        EventoRicevuto: {
            consegna: string;
            /** @description Il corpo com'è arrivato: di solito un oggetto. */
            corpo: {
                [key: string]: unknown;
            };
            evento: string;
            /** Format: date-time */
            ricevutoIl: string;
        };
        FattoreDiEmissione: {
            /**
             * Format: int32
             * @description Il primo anno in cui vale.
             */
            dalAnno: number;
            /** @description Da dove viene. */
            fonte?: string | null;
            /**
             * Format: double
             * @description kg CO2e per unità di attività.
             */
            kgCo2e: number;
        };
        /** @description Quello che il file ha fatto nascere. */
        FattureImportate: {
            /** @description Le fatture, una per corpo del file. */
            fatture: string[];
            /**
             * Format: uuid
             * @description Il fornitore, trovato o nato.
             */
            fornitore: string;
            /** @description Se il fornitore è nato con l'importazione. */
            fornitoreNuovo: boolean;
        };
        FileDaCaricare: {
            crediti?: string | null;
            descrizione?: string | null;
            /**
             * Format: binary
             * @description Il file, al più 50 MB.
             */
            file: string;
            titolo?: string | null;
        };
        FileLetto: {
            /** Format: int32 */
            altezza?: number | null;
            /** Format: date-time */
            caricatoIl: string;
            crediti?: string | null;
            /** @description Il testo alternativo di un'immagine. */
            descrizione?: string | null;
            /** Format: int64 */
            dimensione: number;
            fonteUrl?: string | null;
            /** Format: uuid */
            id: string;
            /** Format: int32 */
            larghezza?: number | null;
            /** @description L'immagine non si ritaglia: nel sito si mostra intera. */
            noRitaglio: boolean;
            nome: string;
            tipo: string;
            titolo?: string | null;
        };
        Flusso: {
            etichetta: string;
            nome: string;
            stati: components["schemas"]["StatoDelFlusso"][];
            /** @description Senza transizioni si passa da uno stato a qualunque altro. */
            transizioni?: components["schemas"]["Transizione"][];
        };
        /** @enum {string} */
        FonteDellaRisposta: "indicatore" | "emissioni" | "testo" | "omesso";
        FonteDiEmissione: {
            /** @description Per lo scope 3, la categoria (per esempio «viaggi di lavoro»). */
            categoria?: string | null;
            codice: string;
            etichetta: string;
            /** @description I fattori, dal più vecchio. */
            fattori: components["schemas"]["FattoreDiEmissione"][];
            /**
             * Format: int32
             * @description 1 le dirette, 2 l'energia comprata, 3 le altre indirette.
             */
            scope: number;
            traduzioni?: {
                [key: string]: string;
            };
            /** @description L'unità del dato di attività: kWh, l, km, kg… */
            unita: string;
        };
        /** @enum {string} */
        FormatoIndicatore: "migliaia";
        /** @enum {string} */
        FormatoRiquadro: "numero" | "migliaia" | "percentuale" | "durata";
        ForzaturaDelPiano: {
            chiusaDa?: string | null;
            chiusaIl?: string | null;
            creataDa?: string | null;
            creataIl: string;
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            indicatore?: string | null;
            motivo: string;
            /** Format: uuid */
            nodo?: string | null;
            /**
             * Format: double
             * @description In percentuale.
             */
            raggiungimento: number;
            /** @description Perché è stata respinta. */
            rifiuto?: string | null;
            stato: components["schemas"]["StatoDellaForzatura"];
        };
        Gruppo: {
            etichetta: string;
            nome: string;
        };
        /** @description Un riquadro della fascia degli indicatori: il valore di un campo o un calcolo su due campi. */
        Indicatore: {
            /**
             * Format: double
             * @description Oltre questa soglia il valore è rosso.
             */
            allarme?: number | null;
            calcolo?: components["schemas"]["CalcoloIndicatore"] | null;
            campi?: string[];
            campo?: string | null;
            etichetta: string;
            formato?: components["schemas"]["FormatoIndicatore"] | null;
            /** @description Il testo piccolo sotto il valore, coi campi fra graffe: `budget {{budget}}`. */
            sotto?: string | null;
        };
        /** @description L'indicatore di una risposta, come lo si mostra. */
        IndicatoreCollegato: {
            codice: string;
            /** Format: uuid */
            id: string;
            nome: string;
            unita: string;
        };
        /** @description Un indicatore con i valori dei suoi periodi. */
        IndicatoreDelPiano: {
            andamento: components["schemas"]["Andamento"];
            /** Format: double */
            base?: number | null;
            chiuso: boolean;
            codice: string;
            /** Format: int32 */
            decimali: number;
            /** Format: uuid */
            id: string;
            /** Format: uuid */
            nodo: string;
            nome: string;
            /** Format: int32 */
            ordine: number;
            periodicita: components["schemas"]["Periodicita"];
            /**
             * Format: double
             * @description Il peso nel raggiungimento del nodo.
             */
            peso: number;
            /** Format: double */
            tolleranza: number;
            unita: string;
            /** @description I valori passano dalla proposta e dalla validazione. */
            validazione: boolean;
            valori: components["schemas"]["ValoreDelPeriodo"][];
        };
        IndicatoreNelConfronto: {
            cambio: components["schemas"]["CambioNelPiano"];
            campi: components["schemas"]["CampoDelPiano"][];
            codice: string;
            /** Format: uuid */
            indicatore: string;
            /** Format: uuid */
            nodo: string;
            nome: string;
        };
        /** @description L'inventario delle emissioni di un esercizio. */
        InventarioDelleEmissioni: {
            /** Format: int32 */
            anno?: number | null;
            dati: components["schemas"]["DatoDiAttivita"][];
            /** Format: uuid */
            esercizio: string;
            motivo?: string | null;
            perFonte: components["schemas"]["TotalePerFonte"][];
            perMese: components["schemas"]["TotalePerMese"][];
            perScope: components["schemas"]["TotalePerScope"][];
            perStruttura: components["schemas"]["TotalePerStruttura"][];
            puoi: components["schemas"]["AzioniSullInventario"];
            /** @description Le fonti dei dati che non hanno un fattore per l'anno: le loro emissioni mancano dai totali. */
            senzaFattore: string[];
            stato: components["schemas"]["StatoDellInventario"];
            /** Format: double */
            tCo2e: number;
        };
        /** @description Un invio allo SDI. */
        InvioSdi: {
            /** Format: date-time */
            aggiornataIl: string;
            /** @description inviata, consegnata, mancataConsegna, scartata, errore. */
            esito: string;
            /** Format: int64 */
            id: number;
            identificativo?: string | null;
            /** Format: date-time */
            inviataIl: string;
            messaggio?: string | null;
            nomeFile: string;
            /** Format: int32 */
            tentativo: number;
        };
        /** @enum {string} */
        Larghezza: "mezza" | "piena";
        /** @description Le lingue del modello e le traduzioni delle sue etichette, come stanno nella tabella `lingue`. */
        LingueDelModello: {
            /** @description La principale per prima. */
            lingue?: string[];
            traduzioni?: {
                [key: string]: {
                    [key: string]: string;
                };
            };
        };
        /**
         * @description Una linguetta della scheda: dei gruppi come pannelli, o le righe collegate di un o2m come tabella (col numero, con
         *     `conta`). Con `attraverso`, le righe di un'altra collezione che puntano alle righe collegate (gli invii ai contatti
         *     dell'account).
         */
        Linguetta: {
            attraverso?: components["schemas"]["Attraverso"] | null;
            collegato?: string | null;
            conta?: boolean;
            etichetta: string;
            gruppi?: string[];
            nome: string;
        };
        LivelloDellaScala: {
            descrizione?: string | null;
            etichetta: string;
            traduzioni?: {
                [key: string]: string;
            };
        };
        /** @description La mappa dei rischi aperti di un esercizio (o di un albero). */
        MappaDeiRischi: {
            /** Format: int64 */
            aperti: number;
            /** @description Tutte le celle, per probabilità e impatto crescenti. */
            celle: components["schemas"]["CellaDellaMappa"][];
            /** Format: int64 */
            chiusi: number;
            /** @description Per soglia, nell'ordine della matrice. */
            livelli: components["schemas"]["ContoPerLivello"][];
            /** Format: int64 */
            misureScadute: number;
        };
        /** @description La matrice dei rischi. */
        MatriceDeiRischi: {
            categorie?: components["schemas"]["CategoriaDiRischio"][];
            /** @description I livelli dell'impatto, dal più basso. */
            impatto: components["schemas"]["LivelloDellaScala"][];
            /** @description I livelli della probabilità, dal più basso: il valore è la posizione, da 1. */
            probabilita: components["schemas"]["LivelloDellaScala"][];
            /** @description Le soglie dei livelli di rischio sul prodotto P×I, in ordine: la prima da 1. */
            soglie: components["schemas"]["SogliaDiRischio"][];
        };
        /**
         * @description Che cosa del totale si riporta nel piano.
         * @enum {string}
         */
        MisuraDaRiportare: "totale" | "scope1" | "scope2" | "scope3";
        MisuraDelRischio: {
            descrizione: string;
            fattaIl?: string | null;
            /** Format: uuid */
            id: string;
            /** @description Chi legge può cambiarne lo stato. */
            puoiAggiornare: boolean;
            responsabile?: components["schemas"]["PersonaDelRischio"] | null;
            /** @description `AAAA-MM-GG`. */
            scadenza?: string | null;
            scaduta: boolean;
            stato: components["schemas"]["StatoDellaMisura"];
        };
        /** @enum {string} */
        MisuraDelleEmissioni: "totale" | "scope1" | "scope2" | "scope3";
        /** @description Una misura sugli elementi: come gli aggregati, con un'etichetta. */
        MisuraRiquadro: {
            campo?: string | null;
            /** @description Un'altra collezione; senza, quella del riquadro. */
            collezione?: string | null;
            etichetta?: string | null;
            /** @description Come il filtro dell'elenco, con le date relative e `responsabile=io`. */
            filtro?: string | null;
            formato?: components["schemas"]["FormatoRiquadro"] | null;
            /** @description `conta` (se manca), `somma`, `media`, `mediana`, `distinti`. */
            misura?: string | null;
            /** @description Uno stato del flusso, o più separati da `|`. */
            stato?: string | null;
            tono?: components["schemas"]["TonoMisura"] | null;
        };
        Modello: {
            cartelle: components["schemas"]["Cartella"][];
            collezioni: components["schemas"]["Collezione"][];
            /** @description I cruscotti (R-058): pagine di riquadri, una può essere la prima. */
            cruscotti?: components["schemas"]["Cruscotto"][];
            /** @description I flussi degli stati; «pubblicazione» c'è anche se non si dichiara. */
            flussi?: components["schemas"]["Flusso"][];
            /** @description Le lingue dei dati (R-134), la principale per prima: `["it", "en"]`. Senza, una lingua sola. */
            lingue?: string[];
            /**
             * @description Le etichette del modello nelle altre lingue (R-134), per lingua e per percorso:
             *     `{ "en": { "collezioni.obiettivi.etichetta": "Objectives" } }` (vedi `traduzioni::CHIAVI`).
             */
            traduzioni?: {
                [key: string]: {
                    [key: string]: string;
                };
            };
        };
        /** @description Le parti del modello che il modulo porta. */
        ModelloDelModulo: {
            cartelle?: components["schemas"]["Cartella"][];
            collezioni?: components["schemas"]["Collezione"][];
            cruscotti?: components["schemas"]["Cruscotto"][];
            flussi?: components["schemas"]["Flusso"][];
            /**
             * @description Le etichette delle sue parti nelle altre lingue (R-134), come il blocco `traduzioni` del modello: valgono quelle
             *     delle lingue che il modello ha.
             */
            traduzioni?: {
                [key: string]: {
                    [key: string]: string;
                };
            };
        };
        /** @description Un modello di scheda: le parti coi loro pesi. */
        ModelloDiScheda: {
            etichetta: string;
            nome: string;
            parti: components["schemas"]["ParteDellaScheda"][];
            /** @description L'etichetta nelle altre lingue del modello dei dati. */
            traduzioni?: {
                [key: string]: string;
            };
        };
        /** @description Una configurazione da salvare. Dei segreti si scrivono solo quelli da cambiare; uno vuoto si toglie. */
        ModificaConfigurazioneSdi: {
            intermediario: string;
            parametri?: {
                [key: string]: unknown;
            };
            segreti?: {
                [key: string]: string;
            };
        };
        /** @description I campi da cambiare; un campo assente resta com'è, `null` lo vuota. */
        ModificaDato: {
            fonte?: string | null;
            /** Format: int32 */
            mese?: number | null;
            nota?: string | null;
            /** Format: double */
            quantita?: number | null;
            /** Format: uuid */
            struttura?: string | null;
        };
        /** @description I campi in `dati` sostituiscono quelli dell'elemento; gli altri restano. */
        ModificaElemento: {
            dati?: {
                [key: string]: unknown;
            } | null;
            /**
             * Format: uuid
             * @description Un altro responsabile, nelle collezioni `proprietario`.
             */
            proprietario?: string | null;
            /** @description Le righe delle o2m, scritte prima del documento nella stessa transazione (R-089): vedi `RigheDelDocumento`. */
            righe?: {
                [key: string]: components["schemas"]["RigaDelDocumento"][];
            } | null;
            stato?: string | null;
        };
        ModificaFile: {
            crediti?: string | null;
            descrizione?: string | null;
            fonteUrl?: string | null;
            noRitaglio: boolean;
            titolo?: string | null;
        };
        /** @description Quello che cambia di un indicatore; ciò che manca resta com'è. */
        ModificaIndicatore: {
            andamento?: components["schemas"]["Andamento"] | null;
            /** Format: double */
            base?: number | null;
            /** Format: int32 */
            decimali?: number | null;
            nome?: string | null;
            periodicita?: components["schemas"]["Periodicita"] | null;
            /** Format: double */
            peso?: number | null;
            /** Format: double */
            tolleranza?: number | null;
            unita?: string | null;
        };
        /** @description I campi della misura da cambiare; il responsabile della misura cambia solo lo stato. */
        ModificaMisura: {
            descrizione?: string | null;
            /** Format: uuid */
            responsabile?: string | null;
            scadenza?: string | null;
            stato?: components["schemas"]["StatoDellaMisura"] | null;
        };
        /** @description I campi da cambiare; un campo assente resta com'è, `null` lo vuota (dove si può). */
        ModificaRischio: {
            categoria?: string | null;
            descrizione?: string | null;
            /** Format: int32 */
            impatto?: number | null;
            /** Format: int32 */
            probabilita?: number | null;
            /** Format: uuid */
            responsabile?: string | null;
            titolo?: string | null;
        };
        /** @description I campi indicati cambiano; la password solo se c'è. Un cognome o un'email vuoti si tolgono. */
        ModificaUtente: {
            cognome?: string | null;
            email?: string | null;
            /** @description I gruppi nuovi, al posto di quelli di prima. */
            gruppi?: string[] | null;
            nome?: string | null;
            password?: string | null;
            passwordDaCambiare?: boolean | null;
            /** @description I progetti nuovi, al posto di quelli di prima. */
            progetti?: string[] | null;
            ruolo?: string | null;
            /** @description Le società nuove, al posto di quelle di prima. */
            societa?: string[] | null;
        };
        ModificaVariazioneDelPiano: {
            /** @description Vuoto, l'atto si toglie. */
            atto?: string | null;
            nome?: string | null;
        };
        ModificaVersione: {
            /** @description I campi da cambiare: si aggiungono a quelli che la versione già cambia. */
            dati: {
                [key: string]: unknown;
            };
        };
        ModoAccesso: {
            accediCome: boolean;
            /** @description Il client pubblico con cui il browser entra dall'identity provider. */
            client?: string | null;
            /** @description L'emittente dell'identity provider, da cui il browser parte per entrare. */
            emittente?: string | null;
            locale: boolean;
            oidc: boolean;
            secondoFattore: boolean;
        };
        /** @description Un modulo installato. */
        ModuloInstallato: {
            /** Format: date-time */
            aggiornatoIl: string;
            /** @description Le collezioni del modulo. */
            collezioni: string[];
            descrizione?: string | null;
            dipende: {
                [key: string]: string;
            };
            /** @description Le collezioni di altri moduli a cui aggiunge campi o azioni (R-107). */
            estende: string[];
            etichetta: string;
            /** Format: date-time */
            installatoIl: string;
            nome: string;
            richiede: string[];
            versione: string;
        };
        MotivoDelRischio: {
            motivo?: string | null;
        };
        MotivoDellInventario: {
            motivo?: string | null;
        };
        /** @description Un nodo come si legge: la gerarchia e il titolo del suo elemento. */
        NodoAlbero: {
            chiusoIl?: string | null;
            /** @description Il codice interno, che non cambia. */
            codice: string;
            collezione: string;
            /** Format: uuid */
            elemento: string;
            /** Format: uuid */
            id: string;
            /** Format: int32 */
            ordine: number;
            /** Format: uuid */
            padre?: string | null;
            /** @description Il codice completo (`001.002`), che segue gli spostamenti. */
            posizione: string;
            /** Format: int32 */
            profondita: number;
            /** @description Senza, se chi legge non vede la collezione. */
            titolo?: string | null;
        };
        /** @description Un nodo com'era a una revisione. */
        NodoAllaRevisione: {
            chiuso: boolean;
            codice: string;
            collezione: string;
            /** @description I campi dell'elemento allora; senza, se chi legge non vede la collezione. */
            dati?: {
                [key: string]: unknown;
            } | null;
            /** Format: uuid */
            elemento: string;
            /** Format: uuid */
            id: string;
            /** Format: int32 */
            ordine: number;
            /** Format: uuid */
            padre?: string | null;
            /**
             * Format: double
             * @description Il peso fra i fratelli nel raggiungimento del padre.
             */
            peso: number;
            posizione: string;
            /** Format: int32 */
            profondita: number;
            /** @description Senza, se chi legge non vede la collezione. */
            titolo?: string | null;
        };
        /** @description Il nodo di un rischio, come lo si mostra. */
        NodoDelRischio: {
            /** Format: uuid */
            albero: string;
            codice: string;
            /** Format: uuid */
            id: string;
            posizione: string;
            /** @description Chi legge il rischio vede il titolo del suo nodo. */
            titolo?: string | null;
        };
        NodoNelConfronto: {
            cambio: components["schemas"]["CambioNelPiano"];
            /** @description I campi cambiati; per un nodo nato, vuoto. */
            campi: components["schemas"]["CampoDelPiano"][];
            codice: string;
            /** Format: uuid */
            nodo: string;
            /** @description La posizione alla revisione `a`. */
            posizione: string;
            titolo?: string | null;
        };
        NuovaForzatura: {
            /** Format: uuid */
            indicatore?: string | null;
            motivo?: string | null;
            /**
             * Format: uuid
             * @description Il nodo o l'indicatore, uno dei due.
             */
            nodo?: string | null;
            /**
             * Format: double
             * @description In percentuale, da 0 a 100.
             */
            raggiungimento: number;
        };
        NuovaMisura: {
            descrizione: string;
            /** Format: uuid */
            responsabile?: string | null;
            /** @description `AAAA-MM-GG`. */
            scadenza?: string | null;
        };
        NuovaRisposta: {
            /** Format: uuid */
            esercizio: string;
            fonte: components["schemas"]["FonteDellaRisposta"];
            /**
             * Format: uuid
             * @description Con la fonte `indicatore`.
             */
            indicatore?: string | null;
            misura?: components["schemas"]["MisuraDelleEmissioni"] | null;
            requisito: string;
            standard: string;
            /** @description Con `testo`, il testo; con `omesso`, il motivo. */
            testo?: string | null;
        };
        NuovaScheda: {
            /** Format: uuid */
            esercizio: string;
            modello: string;
            /** Format: uuid */
            persona: string;
            /** Format: uuid */
            valutatore: string;
        };
        NuovaVariazione: {
            /** @description Il riferimento all'atto che la adotta (una delibera). */
            atto?: string | null;
            /** @description Il nome della revisione, unico: «Variazione 2». */
            nome: string;
            /** @description Le versioni da promuovere insieme. */
            versioni: string[];
        };
        NuovaVariazioneDelPiano: {
            /** @description L'atto che la adotta (una delibera). */
            atto?: string | null;
            /** @description Unico: diventa il nome della revisione. */
            nome: string;
        };
        NuovaVersione: {
            nome: string;
        };
        /** @description Il nome e le condizioni di una vista personale, come `filtro`, `stato` e `ordina` dell'elenco. */
        NuovaVista: {
            aspetto?: string | null;
            etichetta: string;
            filtro?: string | null;
            misura?: string | null;
            ordina?: string | null;
            raggruppa?: string | null;
            stato?: string | null;
            totale?: string | null;
        };
        NuovoAlbero: {
            /** Format: uuid */
            esercizio: string;
            tipo: string;
        };
        NuovoDato: {
            fonte: string;
            /** Format: int32 */
            mese?: number | null;
            nota?: string | null;
            /** Format: double */
            quantita: number;
            /** Format: uuid */
            struttura?: string | null;
        };
        NuovoElemento: {
            dati: {
                [key: string]: unknown;
            };
            /**
             * Format: uuid
             * @description Nelle collezioni `proprietario`; senza, chi crea.
             */
            proprietario?: string | null;
            /** @description Le righe delle o2m, scritte insieme al documento (R-089): vedi `RigheDelDocumento`. */
            righe?: {
                [key: string]: components["schemas"]["RigaDelDocumento"][];
            } | null;
            stato?: string | null;
        };
        NuovoIndicatore: {
            andamento: components["schemas"]["Andamento"];
            /** Format: double */
            base?: number | null;
            /** @description Senza, lo dà il server: `I1`, `I2`… */
            codice?: string | null;
            /** Format: int32 */
            decimali?: number;
            nome: string;
            periodicita: components["schemas"]["Periodicita"];
            /**
             * Format: double
             * @description Il peso nel raggiungimento del nodo; senza, 1.
             */
            peso?: number | null;
            /** Format: double */
            tolleranza?: number;
            unita?: string;
        };
        /** @description Un token per sé (R-008): il token MCP o quello della CLI di uno sviluppatore. Scade sempre, entro un anno. */
        NuovoMioToken: {
            nome: string;
            /** @description Per un token ristretto, i suoi permessi; assente per un token completo come il ruolo. */
            permessi?: components["schemas"]["Permesso"][] | null;
            /** Format: date-time */
            scadeIl: string;
        };
        NuovoNodo: {
            /** @description Il codice interno; senza, lo dà il server. */
            codice?: string | null;
            /** Format: uuid */
            elemento: string;
            /**
             * Format: int32
             * @description Il posto fra i fratelli, da 1; senza, in fondo.
             */
            ordine?: number | null;
            /**
             * Format: uuid
             * @description Senza, una radice.
             */
            padre?: string | null;
        };
        NuovoNome: {
            nuovo: string;
        };
        NuovoOrdine: {
            /** @description Gli elementi nell'ordine nuovo; quelli non indicati vanno in fondo. */
            ids: string[];
        };
        NuovoRischio: {
            categoria?: string | null;
            descrizione?: string | null;
            /** Format: int32 */
            impatto: number;
            /** Format: uuid */
            nodo: string;
            /** Format: int32 */
            probabilita: number;
            /** Format: uuid */
            responsabile?: string | null;
            titolo: string;
        };
        NuovoToken: {
            nome: string;
            /** @description Per un token ristretto, i suoi permessi (come quelli di un ruolo, senza ambito); assente per un token completo. */
            permessi?: components["schemas"]["Permesso"][] | null;
            /** Format: date-time */
            scadeIl?: string | null;
            /** @description Lo username dell'utente come cui agirà. */
            utente: string;
        };
        NuovoUtente: {
            cognome?: string | null;
            email?: string | null;
            gruppi?: string[];
            nome: string;
            /** @description Obbligatoria con l'accesso locale; con l'identity provider non c'è. */
            password?: string | null;
            /** @description Al primo accesso chiede di cambiarla. */
            passwordDaCambiare?: boolean;
            progetti?: string[];
            ruolo: string;
            societa?: string[];
            username: string;
        };
        ObiettivoAssegnato: {
            /** Format: uuid */
            nodo: string;
            /** Format: double */
            peso: number;
        };
        /**
         * @description Un obiettivo della scheda: il nodo, il peso, il raggiungimento (fissato dalla valutazione in poi; prima, quello di
         *     adesso).
         */
        ObiettivoDellaScheda: {
            /** Format: uuid */
            albero: string;
            chiuso: boolean;
            codice: string;
            /** Format: uuid */
            nodo: string;
            /** Format: double */
            peso: number;
            posizione: string;
            /** Format: double */
            raggiungimento?: number | null;
            /** @description Chi legge la scheda vede i titoli dei suoi obiettivi, anche senza leggere la collezione. */
            titolo?: string | null;
        };
        /** @enum {string} */
        Operazione: "installazione" | "aggiornamento" | "rimozione" | "nessuna";
        OrdineCollezioni: {
            /** @description I nomi delle collezioni nell'ordine nuovo; quelle non indicate vanno in fondo. */
            collezioni: string[];
        };
        /** @description Un modulo da installare. */
        Pacchetto: {
            /**
             * @description Gli elementi che nascono con la prima installazione (un piano dei conti, le causali); a un aggiornamento nascono
             *     quelli nuovi, se non ci sono già (R-123).
             */
            contenuti?: components["schemas"]["ContenutoIniziale"][];
            descrizione?: string | null;
            /** @description I moduli che servono, con le versioni ammesse: `{ "anagrafiche": "^1" }`. */
            dipende?: {
                [key: string]: string;
            };
            /**
             * @description Quello che il modulo aggiunge alle collezioni dei moduli da cui dipende (R-107): campi e azioni, che se ne vanno
             *     col modulo.
             */
            estende?: components["schemas"]["EstensioneDellaCollezione"][];
            etichetta: string;
            modello?: components["schemas"]["ModelloDelModulo"];
            /** @description Il nome tecnico, unico: minuscole, cifre e trattino basso. */
            nome: string;
            /** @description I flussi BPMN del modulo (R-094b), che l'estensione `bpm` installa e attiva. */
            processi?: components["schemas"]["ProcessoDelModulo"][];
            /** @description Le estensioni compilate che servono (R-094): `["cms"]`. */
            richiede?: string[];
            /** @description I permessi sulle collezioni del modulo, per ruolo: un ruolo che non c'è nasce. */
            ruoli?: components["schemas"]["Ruolo"][];
            /** @description La versione, `1.2.0`. */
            versione: string;
        };
        PaginaDiElementi: {
            /** Format: int64 */
            dimensione: number;
            /** @description Ce ne sono più di `righeTotali`: il conteggio si è fermato. */
            oltre: boolean;
            /** Format: int64 */
            pagina: number;
            /** @description Il segnalibro per la pagina dopo questa (`dopo`), se la pagina è piena (R-103). */
            prossimo?: string | null;
            righe: components["schemas"]["Elemento"][];
            /**
             * Format: int64
             * @description Quanti elementi rispettano le condizioni; oltre [`CONTEGGIO_MASSIMO`] il conteggio si ferma lì e `oltre` è vero
             *     (R-103).
             */
            righeTotali: number;
        };
        PaginaDiFile: {
            /** Format: int64 */
            dimensione: number;
            /** Format: int64 */
            pagina: number;
            righe: components["schemas"]["FileLetto"][];
            /** Format: int64 */
            righeTotali: number;
        };
        /** @description Un parametro della configurazione di un tipo d'intermediario. */
        Parametro: {
            aiuto?: string | null;
            etichetta: string;
            nome: string;
            obbligatorio: boolean;
            /** @description testo, segreto (cifrato, mai restituito) o booleano. */
            tipo: string;
        };
        /**
         * @description Di che cosa è un cambio nella storia di un nodo.
         * @enum {string}
         */
        ParteDelNodo: "nodo" | "elemento" | "peso" | "indicatore" | "valore";
        ParteDellaScheda: {
            etichetta: string;
            /**
             * Format: double
             * @description Il peso nel punteggio, in percentuale: le parti fanno 100.
             */
            peso: number;
            scala?: components["schemas"]["ScalaDeiPunteggi"] | null;
            tipo: components["schemas"]["TipoDiParte"];
            traduzioni?: {
                [key: string]: string;
            };
            /** @description Per i comportamenti: le voci. */
            voci?: components["schemas"]["VoceDelModello"][];
        };
        /** @description Una parte nel conto: il suo punteggio da 0 a 100, se completo. */
        ParteNelConto: {
            /** Format: double */
            peso: number;
            /** Format: double */
            punteggio?: number | null;
            tipo: components["schemas"]["TipoDiParte"];
        };
        PerUnRequisito: {
            /** Format: uuid */
            esercizio: string;
            lingua?: string | null;
            requisito: string;
            standard: string;
        };
        PerUnaMotivazione: {
            /** Format: uuid */
            indicatore: string;
            /** @description La lingua della risposta (quella dell'interfaccia). */
            lingua?: string | null;
            /** Format: int32 */
            periodo: number;
        };
        PerUnaRelazione: {
            /** Format: uuid */
            albero: string;
            lingua?: string | null;
        };
        /** @enum {string} */
        Periodicita: "annuale" | "semestrale" | "trimestrale" | "mensile";
        Permesso: {
            /** @description Sugli elementi con un responsabile: tutti, quelli del gruppo, i propri; o quelli dei progetti dell'utente. */
            ambito?: components["schemas"]["Ambito"];
            /** @description Il nome di una collezione, `_file` per l'archivio, `_wiki` per il wiki, `*` per tutte. */
            collezione: string;
            /**
             * @description Correggere lo stato: portare un elemento da uno stato a qualunque altro del flusso, senza transizione e con un
             *     motivo, quando lo stato non è quello reale (R-011). Gli stati su cui il ruolo lavora restano il limite.
             */
            correggere?: boolean;
            creare?: boolean;
            eliminare?: boolean;
            /**
             * @description Importare: creare o aggiornare un elemento per chiave naturale, in qualunque stato del flusso, senza percorrere
             *     le transizioni (R-008). Senza, si nasce nello stato iniziale.
             */
            importare?: boolean;
            leggere?: boolean;
            modificare?: boolean;
            /** @description Promuovere le versioni, cioè pubblicare le modifiche proposte. */
            promuovere?: boolean;
            /** @description Gli stati su cui si lavora e che si possono dare; vuoto vuol dire tutti. */
            stati?: string[];
            /**
             * @description Le transizioni del flusso che il ruolo può eseguire; vuoto vuol dire tutte (gli stati restano il limite).
             *     Elencate, si eseguono anche senza `modificare`: il cliente accetta una richiesta che non può riscrivere.
             */
            transizioni?: string[];
        };
        /** @description Una persona a cui si può assegnare qualcosa: chiunque sia entrato vede chi sono, non i loro ruoli. */
        Persona: {
            /** Format: uuid */
            id: string;
            nome: string;
        };
        PersonaDelRischio: {
            /** Format: uuid */
            id: string;
            nome: string;
        };
        /** @description Una persona come la mostra la scheda. */
        PersonaDellaScheda: {
            /** Format: uuid */
            id: string;
            /** @description Cognome e nome. */
            nome: string;
        };
        PesoDelNodo: {
            /** Format: double */
            peso: number;
        };
        /** @description Il piano di un albero com'era a una revisione: i nodi nell'ordine delle posizioni, gli indicatori coi valori. */
        PianoAllaRevisione: {
            /** Format: uuid */
            albero: string;
            indicatori: components["schemas"]["IndicatoreDelPiano"][];
            nodi: components["schemas"]["NodoAllaRevisione"][];
            /** Format: int64 */
            revisione: number;
        };
        PianoRiportato: {
            /** Format: int64 */
            indicatori: number;
        };
        /**
         * @description Una pillola: l'etichetta della scelta di un campo («Cliente»), solo se il campo ha `valore` (in una scelta multipla:
         *     se lo contiene), col valore di un altro campo accanto («Cliente · 46»).
         */
        Pillola: {
            accanto?: string | null;
            campo: string;
            valore?: string | null;
        };
        ProblemDetail: {
            detail?: string | null;
            /** @description Con `violazioni`: l'oggetto respinto (in vsme il riferimento dell'informativa). */
            riferimento?: string | null;
            rule?: string | null;
            /** Format: int32 */
            status: number;
            title: string;
            type: string;
            violations?: components["schemas"]["Violazione"][];
            violazioni?: components["schemas"]["ViolazioneDiRegola"][];
        };
        ProblemaDiRiga: {
            campo?: string | null;
            messaggio: string;
            /** @description La riga del file, contando quella delle intestazioni come la prima. */
            riga: number;
        };
        /**
         * @description Un flusso BPMN di un modulo; in `modulo.json` il diagramma può stare in un file (`"file": "approvazione.bpmn"`,
         *     nella cartella `processi/` del modulo).
         */
        ProcessoDelModulo: {
            codice: string;
            /** @description Il BPMN 2.0 XML. */
            diagramma: string;
            nome: string;
        };
        /** @description Un progetto (un cliente, un'applicazione): il codice è quello che gli elementi portano nel campo progetto. */
        Progetto: {
            etichetta: string;
            nome: string;
        };
        /** @description Una proposta, da rivedere. */
        PropostaDellAssistente: {
            modello: string;
            testo: string;
            /** @description Il contesto era troppo lungo ed è stato tagliato. */
            troncato: boolean;
        };
        /**
         * @description Una proposta di una variazione. `bersaglio` e `padre` possono nominare l'id di una proposta che viene prima, al
         *     posto del nodo o dell'indicatore che quella fa nascere (o, per `elemento`, dell'elemento del suo nodo).
         */
        PropostaDiVariazione: {
            /** Format: uuid */
            bersaglio?: string | null;
            codice?: string | null;
            collezione?: string | null;
            dati?: {
                [key: string]: unknown;
            } | null;
            indicatore?: components["schemas"]["NuovoIndicatore"] | null;
            modifica?: components["schemas"]["ModificaIndicatore"] | null;
            /** Format: int32 */
            ordine?: number | null;
            /** Format: uuid */
            padre?: string | null;
            /** Format: int32 */
            periodo?: number | null;
            /** Format: double */
            peso?: number | null;
            /** Format: double */
            target?: number | null;
            tipo: components["schemas"]["TipoDiProposta"];
        };
        PropostaNellaVariazione: {
            /** Format: uuid */
            id: string;
            /** Format: int32 */
            ordine: number;
            proposta: components["schemas"]["PropostaDiVariazione"];
        };
        /** @description Il prospetto di copertura di uno standard in un esercizio. */
        ProspettoDelloStandard: {
            conti: components["schemas"]["ContiDelProspetto"];
            /** Format: uuid */
            esercizio: string;
            etichetta: string;
            puoi: components["schemas"]["AzioniSulProspetto"];
            righe: components["schemas"]["RigaDelProspetto"][];
            standard: string;
        };
        /** @description L'esito della prova di collegamento. */
        ProvaCollegamento: {
            messaggio: string;
            riuscita: boolean;
        };
        PunteggioDellaVoce: {
            codice: string;
            nota?: string | null;
            /**
             * Format: double
             * @description Senza, il punteggio si toglie.
             */
            punteggio?: number | null;
        };
        /**
         * @description Quando parte un'azione.
         * @enum {string}
         */
        Quando: "primaDiSalvare" | "dopoLaTransizione" | "aComando" | "pianificata";
        RaggiungimentoDelPiano: {
            /** Format: uuid */
            albero: string;
            indicatori: components["schemas"]["RaggiungimentoDiUnaVoce"][];
            /** @description I nodi nell'ordine dell'albero. */
            nodi: components["schemas"]["RaggiungimentoDiUnaVoce"][];
        };
        /**
         * @description Il raggiungimento di un nodo o di un indicatore: quello calcolato e quello che vale, che con una forzatura validata
         *     è il suo. `forzatura` è l'ultima proposta o validata.
         */
        RaggiungimentoDiUnaVoce: {
            /** Format: double */
            calcolato?: number | null;
            /** Format: double */
            effettivo?: number | null;
            forzatura?: components["schemas"]["ForzaturaDelPiano"] | null;
            /** Format: uuid */
            indicatore?: string | null;
            /**
             * Format: uuid
             * @description Il nodo, o il nodo dell'indicatore.
             */
            nodo: string;
            /** Format: double */
            peso: number;
        };
        /**
         * @description Una regola della collezione (R-090): una condizione che i dati di un elemento devono rispettare dopo ogni scrittura,
         *     come «lo sconto non supera il 30% senza la direzione» o «il totale delle righe resta sotto il fido». Legge quello che
         *     legge una condizione di transizione: i campi, le righe delle o2m, `utente`, `responsabile`, `ruolo.<nome>`, `oggi`
         *     e `stato` (quello dopo la scrittura). Vale se la condizione è vera o sconosciuta (un dato che manca non la viola).
         */
        RegolaDellaCollezione: {
            /** @description Il campo su cui mostrare il messaggio; senza, il messaggio vale per tutto l'elemento. */
            campo?: string | null;
            condizione: string;
            /** @description Quello che vede chi la viola. */
            messaggio: string;
            nome: string;
        };
        /** @description La relazione: il piano all'ultima revisione dell'esercizio, coi consuntivi di adesso, e il raggiungimento. */
        RelazioneDelPiano: {
            piano: components["schemas"]["PianoAllaRevisione"];
            raggiungimento: components["schemas"]["RaggiungimentoDelPiano"];
        };
        RequisitoDelloStandard: {
            codice: string;
            obbligatorio?: boolean;
            /** @description La sezione dello standard, per raggruppare. */
            sezione?: string | null;
            tipo: components["schemas"]["TipoDiRequisito"];
            titolo: string;
            traduzioni?: {
                [key: string]: string;
            };
            /** @description Per un quantitativo, l'unità che lo standard chiede. */
            unita?: string | null;
        };
        /** @description Una revisione, senza le sue righe. */
        Revisione: {
            atto?: string | null;
            autore: string;
            /** Format: uuid */
            autoreId?: string | null;
            /** @description modifica, importazione, seme, modello, promozione, variazione, sistema. */
            motivo: string;
            /** @description Il nome di una revisione che lo ha (una variazione), e l'atto che l'ha adottata. */
            nome?: string | null;
            nota?: string | null;
            /** Format: date-time */
            quando: string;
            /** Format: int64 */
            revisione: number;
            /** @description «Accedi come»: chi c'era davvero. */
            simulatoDa?: string | null;
        };
        /** @description Una revisione con quello che ha cambiato. */
        RevisioneCompleta: components["schemas"]["Revisione"] & {
            /** @description Le righe degli elementi che chi chiede può leggere. */
            elementi: components["schemas"]["RigaDiRevisione"][];
            /** @description Le risorse della base e del modello: solo per un amministratore. */
            risorse: components["schemas"]["RevisioneDiRisorsa"][];
        };
        /** @description Una revisione che ha toccato il nodo, coi suoi cambi. */
        RevisioneDelNodo: {
            atto?: string | null;
            autore: string;
            cambi: components["schemas"]["CambioDelNodo"][];
            motivo: string;
            /** @description Il nome di una variazione, e l'atto che l'ha adottata. */
            nome?: string | null;
            nota?: string | null;
            quando: string;
            /** Format: int64 */
            revisione: number;
        };
        /** @description Una revisione che ha toccato l'albero: i suoi nodi, i loro elementi, i loro indicatori o i valori. */
        RevisioneDelPiano: {
            atto?: string | null;
            autore: string;
            motivo: string;
            /** @description Il nome di una variazione, e l'atto che l'ha adottata. */
            nome?: string | null;
            nota?: string | null;
            quando: string;
            /** Format: int64 */
            revisione: number;
        };
        /** @description Una revisione di un elemento: cosa gli è successo. */
        RevisioneDiElemento: {
            autore: string;
            /** @description creato, modificato, eliminato, transizione, promosso, correzione, ripristinato. */
            azione: string;
            /** @description I campi cambiati coi valori: `{ campo: { prima, dopo } }`. */
            cambiati: {
                [key: string]: unknown;
            };
            /** @description I nomi dei campi cambiati (i «modified flags» di Envers); `_responsabile` e `_ordine` stanno fuori dai dati. */
            campiCambiati: string[];
            motivo: string;
            nomeRevisione?: string | null;
            nota?: string | null;
            /** Format: date-time */
            quando: string;
            /** Format: int64 */
            revisione: number;
            simulatoDa?: string | null;
            statoDopo?: string | null;
            statoPrima?: string | null;
            transizione?: string | null;
        };
        /** @description Una riga della storia di una risorsa della base o del modello. */
        RevisioneDiRisorsa: {
            autore: string;
            azione: string;
            cambiati: {
                [key: string]: unknown;
            };
            chiave: string;
            dati?: Record<string, never> | null;
            motivo: string;
            /** Format: date-time */
            quando: string;
            /** Format: int64 */
            revisione: number;
            risorsa: string;
        };
        RichiestaAllAssistente: {
            /** Format: int32 */
            caratteri: number;
            compito: string;
            /** Format: int32 */
            durataMs: number;
            errore?: string | null;
            esito: string;
            /** Format: int64 */
            id: number;
            modello: string;
            quando: string;
            riferimento: Record<string, never>;
            utente?: string | null;
        };
        RichiestaDiAssociazione: {
            passaggio: string;
        };
        RichiestaDiTransizione: {
            /** @description Un motivo, che resta nel registro. */
            nota?: string | null;
        };
        RichiestaImportazione: {
            /** @description Il campo che riconosce un elemento che c'è già: una partita IVA, un'email. */
            chiave?: string | null;
            /** @description Per intestazione, il campo in cui va la colonna (null: si ignora); le altre si abbinano per nome o etichetta. */
            colonne?: {
                [key: string]: string | null;
            };
            duplicati?: components["schemas"]["Duplicati"];
            /** @description Il file CSV, con la riga delle intestazioni. */
            testo: string;
        };
        RiesameDelRischio: {
            autore: string;
            nota?: string | null;
            quando: string;
            valutazione: components["schemas"]["ValutazioneDelRischio"];
        };
        RiesameNuovo: {
            /** Format: int32 */
            impatto: number;
            nota?: string | null;
            /** Format: int32 */
            probabilita: number;
        };
        RifiutoDellaForzatura: {
            motivo?: string | null;
        };
        RifiutoDellaVariazione: {
            motivo?: string | null;
        };
        RigaDelDocumento: {
            dati?: {
                [key: string]: unknown;
            };
            /** Format: uuid */
            id?: string | null;
        };
        RigaDelProspetto: {
            copertura: components["schemas"]["Copertura"];
            obbligatorio: boolean;
            requisito: string;
            risposta?: components["schemas"]["RispostaAlRequisito"] | null;
            sezione?: string | null;
            tipo: components["schemas"]["TipoDiRequisito"];
            titolo: string;
            unita?: string | null;
        };
        RigaDiRevisione: {
            azione: string;
            cambiati: {
                [key: string]: unknown;
            };
            collezione: string;
            /** Format: uuid */
            elemento: string;
            statoDopo?: string | null;
            statoPrima?: string | null;
        };
        RiportoAlbero: {
            /**
             * Format: uuid
             * @description L'esercizio nuovo.
             */
            esercizio: string;
        };
        RiportoFatto: {
            /**
             * Format: double
             * @description Il consuntivo scritto, in t CO2e, coi decimali dell'indicatore.
             */
            consuntivo: number;
            /** Format: uuid */
            indicatore: string;
        };
        RiportoNelPiano: {
            /**
             * Format: uuid
             * @description Un indicatore annuale di un nodo dell'esercizio.
             */
            indicatore: string;
            misura: components["schemas"]["MisuraDaRiportare"];
            /** @description Se il consuntivo esce dal target dove non c'è validazione, il piano la vuole. */
            motivazione?: string | null;
        };
        RiportoPiano: {
            /**
             * Format: uuid
             * @description L'albero dell'esercizio nuovo, dello stesso tipo.
             */
            a: string;
            /**
             * Format: uuid
             * @description L'albero di prima.
             */
            da: string;
        };
        Riquadro: {
            apri?: components["schemas"]["CollegamentoRiquadro"] | null;
            /** @description `elenco` e `tabella`: i campi da mostrare. */
            campi?: string[];
            collezione: string;
            /** @description `aggregato`: le colonne. */
            colonne?: components["schemas"]["ColonnaRiquadro"][];
            confronto?: components["schemas"]["MisuraRiquadro"] | null;
            data?: string | null;
            etichetta: string;
            /** @description Le etichette delle fonti, a destra del titolo. */
            fonti?: string[];
            /**
             * Format: int32
             * @description Quanti terzi della riga: 1 (se manca), 2 o 3.
             */
            larghezza?: number | null;
            /**
             * Format: int64
             * @description `linee`: gli ultimi N mesi (12 se manca).
             */
            mesi?: number | null;
            misura?: components["schemas"]["MisuraRiquadro"] | null;
            /** @description `barre` e `aggregato`: il raggruppamento. */
            per?: string | null;
            /** @description `aggregato`: il secondo raggruppamento. */
            per2?: string | null;
            /**
             * Format: int64
             * @description `elenco` e `tabella`: quante righe (5 se manca).
             */
            quante?: number | null;
            rapporto?: components["schemas"]["MisuraRiquadro"] | null;
            /** @description `linee`: una serie per misura, sul mese di `data`. */
            serie?: components["schemas"]["MisuraRiquadro"][];
            /** @description `contatore`: altri numeri piccoli sotto, con la loro etichetta. */
            sotto?: components["schemas"]["MisuraRiquadro"][];
            /** @description Il testo piccolo accanto al titolo («ultimi 12 mesi · k€»). */
            sottotitolo?: string | null;
            tipo: components["schemas"]["TipoRiquadro"];
            /** @description `elenco` e `tabella`: la vista della collezione. */
            vista?: string | null;
        };
        /** @description Un rischio intero. */
        RischioDelRegistro: {
            categoria?: string | null;
            codice: string;
            descrizione?: string | null;
            /** Format: uuid */
            esercizio: string;
            /** Format: uuid */
            id: string;
            inerente: components["schemas"]["ValutazioneDelRischio"];
            misure: components["schemas"]["MisuraDelRischio"][];
            motivo?: string | null;
            nodo: components["schemas"]["NodoDelRischio"];
            puoi: components["schemas"]["AzioniSulRischio"];
            residuo?: components["schemas"]["ValutazioneDelRischio"] | null;
            responsabile?: components["schemas"]["PersonaDelRischio"] | null;
            /** @description Dal più recente. */
            riesami: components["schemas"]["RiesameDelRischio"][];
            stato: components["schemas"]["StatoDelRischio"];
            titolo: string;
        };
        /** @description Un rischio nell'elenco. */
        RischioInElenco: {
            categoria?: string | null;
            codice: string;
            /** Format: uuid */
            esercizio: string;
            /** Format: uuid */
            id: string;
            inerente: components["schemas"]["ValutazioneDelRischio"];
            /**
             * Format: int64
             * @description Le misure da fare o in corso, e quelle scadute fra queste.
             */
            misureAperte: number;
            /** Format: int64 */
            misureScadute: number;
            nodo: components["schemas"]["NodoDelRischio"];
            residuo?: components["schemas"]["ValutazioneDelRischio"] | null;
            responsabile?: components["schemas"]["PersonaDelRischio"] | null;
            stato: components["schemas"]["StatoDelRischio"];
            titolo: string;
        };
        RispostaAlRequisito: {
            approvataDa?: string | null;
            approvataIl?: string | null;
            fonte: components["schemas"]["FonteDellaRisposta"];
            /** Format: uuid */
            id: string;
            indicatore?: components["schemas"]["IndicatoreCollegato"] | null;
            misura?: components["schemas"]["MisuraDelleEmissioni"] | null;
            /** @description Il valore può cambiare: l'inventario delle emissioni è ancora aperto. */
            provvisorio: boolean;
            stato: components["schemas"]["StatoDellaRisposta"];
            /** @description Il testo, o il motivo dell'omissione. */
            testo?: string | null;
            unita?: string | null;
            /**
             * Format: double
             * @description Il valore dalla fonte, se c'è.
             */
            valore?: number | null;
        };
        /** @description I risultati di una collezione. */
        RisultatiDellaCollezione: {
            collezione: string;
            elementi: components["schemas"]["Trovato"][];
            etichetta: string;
            icona: string;
            /**
             * Format: int64
             * @description Quanti elementi corrispondono, anche oltre quelli restituiti.
             */
            totale: number;
        };
        Ruolo: {
            amministratore?: boolean;
            etichetta: string;
            nome: string;
            permessi?: components["schemas"]["Permesso"][];
        };
        Salute: {
            versione: string;
        };
        ScalaDeiPunteggi: {
            /** Format: double */
            max: number;
            /** Format: double */
            min: number;
        };
        Scelta: {
            testo: string;
            valore: components["schemas"]["ValoreScelta"];
        };
        /**
         * @description La scheda di un elemento come quella del mock di PS 360 (R-057): una testata con monogramma, pillole e indicatori, e
         *     le linguette coi gruppi come pannelli e le righe collegate come tabelle. Si apre in lettura, «Modifica» apre il modulo.
         */
        Scheda: {
            linguette?: components["schemas"]["Linguetta"][];
            testata?: components["schemas"]["TestataScheda"] | null;
        };
        /** @description Una scheda intera. */
        SchedaDiValutazione: {
            commento?: string | null;
            /** Format: uuid */
            esercizio: string;
            /** Format: uuid */
            id: string;
            /** @description Il modello, nella lingua chiesta. */
            modello: components["schemas"]["ModelloDiScheda"];
            /** @description Perché è stata riaperta, l'ultima volta. */
            motivo?: string | null;
            nota?: string | null;
            obiettivi: components["schemas"]["ObiettivoDellaScheda"][];
            parti: components["schemas"]["ParteNelConto"][];
            persona: components["schemas"]["PersonaDellaScheda"];
            provvisorio: boolean;
            /**
             * Format: double
             * @description Fissato dalla valutazione; prima, il conto provvisorio (se completo).
             */
            punteggio?: number | null;
            puoi: components["schemas"]["AzioniPossibili"];
            stato: components["schemas"]["StatoDellaScheda"];
            valutatore: components["schemas"]["PersonaDellaScheda"];
            voci: components["schemas"]["VoceDellaScheda"][];
        };
        /** @description Una scheda nell'elenco. */
        SchedaInElenco: {
            /** Format: uuid */
            esercizio: string;
            etichetta: string;
            /** Format: uuid */
            id: string;
            modello: string;
            persona: components["schemas"]["PersonaDellaScheda"];
            /** Format: double */
            punteggio?: number | null;
            stato: components["schemas"]["StatoDellaScheda"];
            valutatore: components["schemas"]["PersonaDellaScheda"];
        };
        /** @description Il valore di un periodo, per intero: ciò che manca diventa vuoto. */
        ScritturaValore: {
            /** Format: double */
            consuntivo?: number | null;
            motivazione?: string | null;
            /** Format: double */
            target?: number | null;
        };
        /** @description Una società: i dati che vanno nelle intestazioni delle stampe e, come cedente, nella fattura elettronica (R-098). */
        Societa: {
            cap?: string | null;
            codiceFiscale?: string | null;
            comune?: string | null;
            email?: string | null;
            /** @description Via e numero civico. */
            indirizzo?: string | null;
            /**
             * Format: uuid
             * @description Un file (un'immagine) caricato prima: il logo delle stampe della società.
             */
            logo?: string | null;
            /** @description Il codice ISO del paese, due lettere; vuoto vale IT. */
            nazione?: string | null;
            /** @description Il codice, che non cambia: minuscole, cifre e trattini. */
            nome: string;
            partitaIva?: string | null;
            pec?: string | null;
            /** @description La predefinita: la prima lo è da sola; sceglierne un'altra la toglie a quella di prima. */
            predefinita?: boolean;
            /** @description La sigla, due lettere. */
            provincia?: string | null;
            ragioneSociale: string;
            reaNumero?: string | null;
            /** @description L'ufficio del REA, sigla della provincia. */
            reaUfficio?: string | null;
            /** @description Il regime fiscale della FatturaPA, da RF01 a RF19. */
            regimeFiscale?: string | null;
            /** @description LN in liquidazione no, LS sì: la FatturaPA lo chiede con il REA. */
            statoLiquidazione?: string | null;
            telefono?: string | null;
        };
        SogliaDiRischio: {
            /**
             * Format: int32
             * @description Il prodotto P×I da cui comincia.
             */
            da: number;
            etichetta: string;
            nome: string;
            traduzioni?: {
                [key: string]: string;
            };
        };
        Sorgente: {
            attiva: boolean;
            /** Format: date-time */
            creataIl: string;
            etichetta: string;
            nome: string;
        };
        SpostaNodo: {
            /**
             * Format: int32
             * @description Il posto fra i fratelli nuovi, da 1; senza, in fondo.
             */
            ordine?: number | null;
            /**
             * Format: uuid
             * @description Il padre nuovo; senza, il nodo diventa una radice.
             */
            padre?: string | null;
        };
        /** @description Una stampa della collezione. */
        StampaDellaCollezione: {
            /** @description Il testo nel menù «Stampa». */
            etichetta: string;
            /** @description Il modello Typst. */
            modello: string;
            /** @description Il nome tecnico, unico nella collezione; è anche il nome del file. */
            nome: string;
        };
        StandardDiRendicontazione: {
            codice: string;
            etichetta: string;
            requisiti: components["schemas"]["RequisitoDelloStandard"][];
            traduzioni?: {
                [key: string]: string;
            };
        };
        /** @description Gli elementi che, cambiando il flusso della collezione, passano da uno stato a un altro. */
        StatoCambiato: {
            /** @description Quello che avranno: lo stesso nome nel flusso nuovo, o il suo iniziale; nullo se la collezione non ha più stati. */
            a?: string | null;
            /** @description Lo stato che hanno ora; nullo per chi non ne aveva. */
            da?: string | null;
            /** Format: int64 */
            elementi: number;
        };
        StatoDelFlusso: {
            /**
             * @description Il documento è chiuso (R-089): in questo stato i suoi dati non cambiano e le righe delle sue o2m non si creano,
             *     non cambiano e non si eliminano. Si esce con una transizione del flusso, come da ogni stato.
             */
            chiuso?: boolean;
            /** @description Un colore CSS per la pastiglia dello stato. */
            colore?: string | null;
            etichetta: string;
            /** @description Lo stato di chi nasce; uno solo per flusso. */
            iniziale?: boolean;
            /** @description Non si vede nemmeno in anteprima (un archivio). */
            nascosto?: boolean;
            nome: string;
            /** @description Il sito lo mostra al pubblico. */
            pubblico?: boolean;
        };
        /** @enum {string} */
        StatoDelRischio: "aperto" | "chiuso";
        /** @enum {string} */
        StatoDelValore: "in_lavorazione" | "proposto" | "validato" | "respinto";
        /** @description L'assistente com'è per chi chiede. */
        StatoDellAssistente: {
            acceso: boolean;
            modello?: string | null;
            /** @description Acceso e chi chiede ha `_assistente`. */
            puoi: boolean;
        };
        /** @enum {string} */
        StatoDellInventario: "aperto" | "chiuso";
        /** @enum {string} */
        StatoDellaForzatura: "proposta" | "validata" | "respinta" | "superata";
        /** @enum {string} */
        StatoDellaMisura: "da_fare" | "in_corso" | "fatta" | "annullata";
        /** @enum {string} */
        StatoDellaRisposta: "da_rivedere" | "approvata";
        /** @enum {string} */
        StatoDellaScheda: "bozza" | "assegnata" | "valutata" | "chiusa";
        /** @enum {string} */
        StatoDellaVariazione: "aperta" | "approvata" | "respinta";
        /** @description La storia di un nodo, dalla revisione più recente. */
        StoriaDelNodo: {
            /** Format: uuid */
            albero: string;
            codice: string;
            /** @description La collezione dell'elemento, per le etichette dei campi. */
            collezione: string;
            /** Format: uuid */
            nodo: string;
            revisioni: components["schemas"]["RevisioneDelNodo"][];
        };
        /**
         * @description Da dove vengono i valori che un campo stringa propone.
         * @enum {string}
         */
        Suggerimenti: "usati";
        TestataScheda: {
            indicatori?: components["schemas"]["Indicatore"][];
            /** @description Il campo da cui prendere le iniziali del monogramma. */
            monogramma?: string | null;
            pillole?: components["schemas"]["Pillola"][];
            /** @description I campi che stanno sotto il titolo, separati da un punto. */
            sottotitolo?: string[];
        };
        /** @description Un tipo d'albero e la sua scala. */
        TipoAlbero: {
            etichetta: string;
            nome: string;
            scala: components["schemas"]["TipoDiNodo"][];
            /** @description L'etichetta nelle altre lingue del modello: `{ "en": "Sustainability plan" }`. */
            traduzioni?: {
                [key: string]: string;
            };
        };
        /** @enum {string} */
        TipoCampo: "stringa" | "testo" | "ricco" | "intero" | "decimale" | "valuta" | "booleano" | "data" | "dataOra" | "url" | "email" | "telefono" | "indirizzo" | "colore" | "slug" | "scelta" | "sceltaIntera" | "sceltaMultipla" | "gruppo" | "avviso" | "ripetitore" | "immagine" | "file" | "files" | "m2o" | "o2m" | "m2m" | "m2a" | "utente" | "utenti";
        /** @description Una collezione sulla scala di un tipo d'albero. */
        TipoDiNodo: {
            collezione: string;
            /**
             * Format: int32
             * @description 1 è il gradino più alto; più gradini possono essere uguali.
             */
            gradino: number;
            /** @description I nodi di questa collezione portano indicatori (`ordito-piano`). */
            indicatori?: boolean;
            /** @description I campi che il riporto copia nell'elemento dell'esercizio nuovo. */
            riporta?: string[];
            /** @description Il campo che dà il titolo del nodo. */
            titolo?: string;
            /** @description I valori dei loro indicatori passano dalla proposta e dalla validazione; senza, scritti sono validati. */
            validazione?: boolean;
        };
        /** @enum {string} */
        TipoDiParte: "obiettivi" | "comportamenti";
        /** @enum {string} */
        TipoDiProposta: "elemento" | "nodo_nuovo" | "nodo_chiuso" | "indicatore_nuovo" | "indicatore_modifica" | "indicatore_chiuso" | "target" | "peso_nodo";
        /** @enum {string} */
        TipoDiRequisito: "quantitativo" | "qualitativo";
        /** @description Un tipo d'intermediario coi suoi parametri. */
        TipoIntermediario: {
            etichetta: string;
            nome: string;
            parametri: components["schemas"]["Parametro"][];
        };
        /** @enum {string} */
        TipoRiquadro: "contatore" | "linee" | "barre" | "elenco" | "tabella" | "aggregato";
        Titolo: {
            collezione: string;
            /** Format: uuid */
            id: string;
            stato?: string | null;
            titolo: string;
        };
        Token: {
            /** Format: date-time */
            creatoIl: string;
            /** Format: uuid */
            id: string;
            nome: string;
            /** @description I permessi del token, se è ristretto: vale ciò che ammettono anche il ruolo dell'utente. Senza, è completo. */
            permessi?: components["schemas"]["Permesso"][] | null;
            /** @description I permessi salvati non si leggono più (R-007): il token non apre niente finché non lo si sostituisce. */
            permessiIlleggibili?: boolean;
            /** Format: date-time */
            scadeIl?: string | null;
            /**
             * Format: date-time
             * @description L'ultima volta che è stato usato, al minuto.
             */
            usatoIl?: string | null;
            /** @description Lo username dell'utente come cui agisce. */
            utente: string;
        };
        TokenCreato: {
            /** @description Il testo del token: si vede solo adesso. */
            segreto: string;
            token: components["schemas"]["Token"];
        };
        /**
         * @description Il tono di un numero piccolo sotto un contatore.
         * @enum {string}
         */
        TonoMisura: "pericolo";
        TotalePerFonte: {
            etichetta: string;
            /** Format: double */
            fattore?: number | null;
            fonte: string;
            /** Format: double */
            quantita: number;
            /** Format: int32 */
            scope: number;
            /** Format: double */
            tCo2e: number;
            unita: string;
        };
        TotalePerMese: {
            /**
             * Format: int32
             * @description Senza, i dati dell'anno intero.
             */
            mese?: number | null;
            /** Format: double */
            tCo2e: number;
        };
        TotalePerScope: {
            /** Format: int32 */
            scope: number;
            /** Format: double */
            tCo2e: number;
        };
        TotalePerStruttura: {
            posizione?: string | null;
            /**
             * Format: uuid
             * @description Senza, i dati che non dicono la struttura.
             */
            struttura?: string | null;
            /** Format: double */
            tCo2e: number;
            titolo?: string | null;
        };
        /**
         * @description Le traduzioni da scrivere, per lingua: ogni lingua che compare si riscrive per intero (un campo che manca o è vuoto
         *     si toglie); quelle che non compaiono restano come sono. La principale si scrive con la modifica dell'elemento.
         */
        TraduzioniDaScrivere: {
            testi: {
                [key: string]: {
                    [key: string]: string | null;
                };
            };
        };
        /** @description Le traduzioni di un elemento: le lingue, i campi traducibili, i testi per lingua (la principale compresa). */
        TraduzioniDiElemento: {
            campi: string[];
            lingue: string[];
            testi: {
                [key: string]: {
                    [key: string]: string;
                };
            };
        };
        Transizione: {
            a: string;
            /**
             * @description La guardia: un'espressione di `ordito-espressioni` sull'elemento e su chi agisce (`condizioni.rs`). La
             *     transizione si esegue solo quando vale vero.
             */
            condizione?: string | null;
            /** @description Gli stati da cui si parte; vuoto vuol dire da qualunque. */
            da?: string[];
            etichetta: string;
            /** @description Quello che vede chi viene fermato dalla condizione; obbligatorio con la condizione. */
            messaggio?: string | null;
            nome: string;
        };
        TransizioneValore: {
            /** @description Per respingere, obbligatorio. */
            motivo?: string | null;
        };
        /** @description Un elemento trovato. */
        Trovato: {
            /** @description I valori dei campi che l'elenco della collezione mostra in colonna, come li dà l'elenco. */
            dati: {
                [key: string]: unknown;
            };
            /** Format: uuid */
            id: string;
            stato?: string | null;
            titolo: string;
        };
        Utente: {
            /** @description Un'utenza disattivata non entra più, ma resta autrice di ciò che ha scritto. */
            attivo: boolean;
            cognome?: string | null;
            email?: string | null;
            gruppi: string[];
            /** Format: uuid */
            id: string;
            nome: string;
            /** @description Nome e cognome, come si mostrano. */
            nomeCompleto: string;
            passwordDaCambiare: boolean;
            /** @description I progetti dell'utente: con l'ambito «progetto» vede solo i loro elementi. */
            progetti: string[];
            ruolo: string;
            /** @description L'Authenticator è associato (il primo codice giusto è arrivato). */
            secondoFattore: boolean;
            /** @description Le società in cui lavora (R-097); senza, lavora nella predefinita. Facoltativo nel contratto. */
            societa?: string[];
            username: string;
        };
        /** @description Il valore di un indicatore in un periodo. */
        ValoreDelPeriodo: {
            /** Format: double */
            consuntivo?: number | null;
            etichetta: string;
            fuoriTarget: boolean;
            motivazione?: string | null;
            /** @description Perché è stato respinto. */
            motivo?: string | null;
            /** Format: int32 */
            periodo: number;
            /**
             * Format: double
             * @description Secondo l'andamento: positivo è meglio del target. Con target e consuntivo.
             */
            scostamento?: number | null;
            stato: components["schemas"]["StatoDelValore"];
            /** Format: double */
            target?: number | null;
        };
        ValoreProposto: {
            valore: string;
        };
        ValoreScelta: number | string;
        /** @description Una valutazione: probabilità, impatto, il loro prodotto e il livello. */
        ValutazioneDelRischio: {
            /** Format: int32 */
            impatto: number;
            /** @description Il nome della soglia. */
            livello: string;
            /** Format: int32 */
            probabilita: number;
            /** Format: int32 */
            punteggio: number;
        };
        /** @description Una variazione del piano di un albero, con le sue proposte. */
        VariazioneDelPiano: {
            /** Format: uuid */
            albero: string;
            atto?: string | null;
            chiusaDa?: string | null;
            chiusaIl?: string | null;
            creataDa?: string | null;
            creataIl: string;
            /** Format: uuid */
            id: string;
            /** @description Perché è stata respinta. */
            motivo?: string | null;
            nome: string;
            /** Format: int32 */
            numero: number;
            proposte: components["schemas"]["PropostaNellaVariazione"][];
            /**
             * Format: int64
             * @description La revisione che l'ha applicata.
             */
            revisione?: number | null;
            stato: components["schemas"]["StatoDellaVariazione"];
        };
        VariazioneFatta: {
            /** @description Gli elementi promossi, nell'ordine delle versioni. */
            elementi: string[];
            nome: string;
            /** Format: int64 */
            revisione: number;
        };
        Versione: {
            creataDa?: string | null;
            /** Format: date-time */
            creataIl: string;
            /** @description I campi che la versione cambia. */
            delta: {
                [key: string]: unknown;
            };
            /** Format: uuid */
            elemento: string;
            /** Format: uuid */
            id: string;
            nome: string;
            /** Format: date-time */
            promossaIl?: string | null;
        };
        /** @description Una versione con i dati che l'elemento avrebbe se la si promuovesse. */
        VersioneLetta: {
            collezione: string;
            dati: {
                [key: string]: unknown;
            };
            stato?: string | null;
            versione: components["schemas"]["Versione"];
        };
        /** @description Un campo che non va. `field` è il nome del campo, oppure un percorso dentro di esso: `social[1].url`. */
        Violazione: {
            field: string;
            message: string;
        };
        /** @description Una regola che un oggetto non rispetta: il suo codice, il messaggio, e il campo se è di uno solo. */
        ViolazioneDiRegola: {
            campo?: string | null;
            codice: string;
            messaggio: string;
        };
        /**
         * @description Una vista dell'elenco: un filtro col suo nome, uno stato, un ordinamento. Nei filtri sulle date `oggi`, `oggi+7` e
         *     `oggi-30` valgono il giorno in cui si guarda.
         */
        Vista: {
            /** @description Un'altra vista della collezione, mostrata accanto a questa («I miei to-do» accanto al calendario, R-059). */
            accanto?: string | null;
            /** @description `tabella` (se manca), `kanban` (R-052) o `calendario` (R-059). */
            aspetto?: string | null;
            etichetta: string;
            /** @description In evidenza nella prima pagina: le sue prime righe, nel perimetro di chi guarda («le mie attività scadute»). */
            evidenza?: boolean;
            /** @description Come il `filtro` dell'elenco: `scadenza<oggi;tipo=chiamata`. */
            filtro?: string | null;
            /** @description Il kanban: `somma` (se manca), `media`, `minimo`, `massimo`. */
            misura?: string | null;
            nome: string;
            /** @description Come l'`ordina` dell'elenco: `scadenza`, `-modificatoIl`. */
            ordina?: string | null;
            /**
             * @description Il calendario: un campo molti a uno della collezione, il cui elemento si mostra come pastiglia in testa al
             *     giorno («Giro Liguria · 28/11», R-061).
             */
            pastiglia?: string | null;
            /** @description Il kanban: `stato` o un campo scelta; il calendario: il campo data o data e ora. */
            raggruppa?: string | null;
            /** @description Solo gli elementi in questo stato del flusso, o in uno di più separati da `|`. */
            stato?: string | null;
            /** @description Il kanban: il campo numerico del totale per colonna. */
            totale?: string | null;
        };
        /** @description Una vista personale. */
        VistaPersonale: {
            /** @description `tabella` o `kanban` (R-052); con `raggruppa`, `totale` e `misura` come nelle viste del modello. */
            aspetto?: string | null;
            etichetta: string;
            filtro?: string | null;
            /** Format: uuid */
            id: string;
            misura?: string | null;
            ordina?: string | null;
            raggruppa?: string | null;
            stato?: string | null;
            totale?: string | null;
        };
        VoceDelModello: {
            codice: string;
            descrizione?: string | null;
            etichetta: string;
            /** @description L'etichetta nelle altre lingue. */
            traduzioni?: {
                [key: string]: string;
            };
        };
        VoceDellaScheda: {
            codice: string;
            nota?: string | null;
            /** Format: double */
            punteggio?: number | null;
        };
        Webhook: {
            attivo: boolean;
            /** @description Le risorse (nel CMS le collezioni); vuoto: tutte. */
            collezioni: string[];
            /** Format: date-time */
            creatoIl: string;
            /** @description Nel CMS `elemento.creato`, `elemento.modificato`, `elemento.eliminato`. */
            eventi: string[];
            /** Format: uuid */
            id: string;
            nome: string;
            /** @description La chiave della firma: serve al destinatario per verificarla. */
            segreto: string;
            url: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    fineSimulazione: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    accediCome: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                utente: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Apertura"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    chiSono: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChiSono"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    entrata: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Credenziali"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Entrata"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    modo: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ModoAccesso"];
                };
            };
        };
    };
    cambiaPassword: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CambioPassword"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    confermaCodice: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CodiceDelSecondoFattore"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Entrata"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    associa: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RichiestaDiAssociazione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Associazione"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    alberiElenco: {
        parameters: {
            query?: {
                esercizio?: string;
                tipo?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlberoDiEsercizio"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    alberiCrea: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovoAlbero"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlberoDiEsercizio"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    alberiNodoChiudi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nodo: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NodoAlbero"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    alberiNodoSposta: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nodo: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SpostaNodo"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NodoAlbero"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    alberiTipi: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TipoAlbero"][];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    alberiTipoScrivi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TipoAlbero"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TipoAlbero"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    alberiLeggi: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlberoLetto"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    alberiNodoCrea: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovoNodo"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NodoAlbero"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    alberiRiporta: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RiportoAlbero"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AlberoDiEsercizio"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    aspetto: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Aspetto"];
                };
            };
        };
    };
    fileDellAspetto: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                file: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": components["schemas"]["Binario"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    assistenteStato: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StatoDellAssistente"];
                };
            };
        };
    };
    assistenteDomanda: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DomandaAllAssistente"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PropostaDellAssistente"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    assistenteMotivazione: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PerUnaMotivazione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PropostaDellAssistente"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    assistenteRelazione: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PerUnaRelazione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PropostaDellAssistente"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    assistenteRequisito: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PerUnRequisito"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PropostaDellAssistente"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    assistenteRichieste: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RichiestaAllAssistente"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    aggregati: {
        parameters: {
            query?: {
                /** @description `conta` (se manca), `somma`, `media`, `mediana` (di un campo numerico) o `distinti` (i valori diversi di un campo). */
                misura?: string;
                /** @description Il campo della misura; con `conta` non serve. */
                campo?: string;
                /** @description Il primo raggruppamento: `stato` o un campo scelta, m2o, sì/no o testo. */
                per?: string;
                /** @description Il secondo raggruppamento, come `per`. */
                per2?: string;
                /** @description Il terzo raggruppamento, come `per`. */
                per3?: string;
                /** @description Un campo data: si raggruppa per il suo mese (`AAAA-MM`), prima di `per`. */
                mese?: string;
                /** @description Con `mese`: solo gli ultimi N mesi, questo compreso (al più 60). */
                mesi?: number;
                /** @description Come l'elenco. */
                q?: string;
                /** @description Uno stato, o più separati da `|`. */
                stato?: string;
                /** @description Come l'elenco, con le date relative (`inizio_mese-1m`) e `responsabile=io`. */
                filtro?: string;
            };
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Aggregato"][];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    esecuzioniPianificate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                collezione: string;
                azione: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Esecuzione"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    eseguiPianificata: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                collezione: string;
                azione: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Esecuzione"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    prossimoValore: {
        parameters: {
            query?: {
                /** @description Il valore del campo progetto della collezione (l'id del progetto collegato): conta solo quel progetto. */
                progetto?: string;
            };
            header?: never;
            path: {
                collezione: string;
                campo: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ValoreProposto"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    valoriUsati: {
        parameters: {
            query?: {
                /** @description Il valore del campo progetto della collezione (l'id del progetto collegato): conta solo quel progetto. */
                progetto?: string;
            };
            header?: never;
            path: {
                collezione: string;
                campo: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": string[];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    colonne: {
        parameters: {
            query: {
                /** @description `stato`, o il nome di un campo scelta. */
                raggruppa: string;
                /** @description Un campo numerico (intero, decimale, valuta) da sommare per colonna. */
                totale?: string;
                /** @description `somma` (predefinita), `media`, `minimo`, `massimo`. */
                misura?: string;
                /** @description Come l'elenco. */
                q?: string;
                /** @description Come l'elenco; raggruppando per stato non vale. */
                stato?: string;
                /** @description Come l'elenco. */
                filtro?: string;
                /** @description Come l'elenco: l'ordine delle schede in ogni colonna. */
                ordina?: string;
                /** @description Le schede per colonna: 50 se non detto, al più 200. */
                dimensione?: number;
                /** @description Solo questa colonna (vuoto: «Senza valore»), alla pagina `pagina`: per «Altre N». */
                valore?: string;
                /** @description Da 1, con `valore`. */
                pagina?: number;
            };
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Colonna"][];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    elenco: {
        parameters: {
            query?: {
                /** @description Cerca nei campi di testo. */
                q?: string;
                /** @description Solo gli elementi in questo stato, o in uno di più separati da `|` (`pianificata|in_lavorazione`). */
                stato?: string;
                /**
                 * @description Condizioni separate da `;`: `campo=valore`, `campo=a|b`, `campo!=v`, `campo>v` (e `>=`, `<`, `<=`), `campo~testo`,
                 *     `campo=` (vuoto). Su un m2m o un elenco di file `=` vale «contiene».
                 */
                filtro?: string;
                /** @description I campi di `dati` da restituire, separati da virgole; senza, tutti. */
                campi?: string;
                /**
                 * @description Fino a tre campi separati da virgola (`-scadenza,ragione_sociale`): nomi di campi o `modificatoIl`, con `-` davanti
                 *     decrescente. Senza, l'ordine della collezione se è ordinabile, altrimenti l'ultima modifica.
                 */
                ordina?: string;
                /** @description Da 1. */
                pagina?: number;
                dimensione?: number;
                /**
                 * @description La pagina dopo l'ultimo elemento letto: il `prossimo` della pagina prima, con lo stesso ordinamento e le stesse
                 *     condizioni (R-103). Al posto di `pagina`, che conta gli elementi da saltare: con molti elementi è più veloce.
                 */
                dopo?: string;
                /**
                 * @description I campi traducibili in questa lingua del modello (R-134): li dà, ci ordina, filtra e cerca; dove la traduzione
                 *     manca, la principale. Senza, la principale.
                 */
                lingua?: string;
            };
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginaDiElementi"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    importaElemento: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ElementoImportato"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EsitoElementoImportato"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    crea: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovoElemento"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Elemento"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    eliminati: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ElementoEliminato"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    esporta: {
        parameters: {
            query?: {
                /** @description Come l'elenco. */
                q?: string;
                /** @description Come l'elenco. */
                stato?: string;
                /** @description Come l'elenco. */
                filtro?: string;
                /** @description Come l'elenco. */
                ordina?: string;
            };
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/csv": components["schemas"]["Binario"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    importaFatturaRicevuta: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/xml": string;
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FattureImportate"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    importa: {
        parameters: {
            query?: {
                /** @description Vero per conoscere gli effetti senza applicare la modifica. */
                prova?: boolean;
            };
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RichiestaImportazione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EsitoImportazione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    ordina: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovoOrdine"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    singleton: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Elemento"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    visteMie: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VistaPersonale"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    vistaCrea: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovaVista"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VistaPersonale"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    leggi: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Elemento"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    elimina: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    modifica: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModificaElemento"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Elemento"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    eseguiAzione: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                azione: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Elemento"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    correggiStato: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CorrezioneDiStato"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Elemento"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    fatturaElettronica: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/xml": components["schemas"]["Binario"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ripristina: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ElementoRipristinato"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    inviiSdi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InvioSdi"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    inviaSdi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InvioSdi"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    stampa: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                stampa: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/pdf": components["schemas"]["Binario"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    traduzioni: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TraduzioniDiElemento"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    scriviTraduzioni: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TraduzioniDaScrivere"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TraduzioniDiElemento"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    transita: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                transizione: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RichiestaDiTransizione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Elemento"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    versioni: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Versione"][];
                };
            };
        };
    };
    apriVersione: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovaVersione"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Versione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    emissioniCatalogo: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CatalogoDelleEmissioni"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    emissioniCatalogoScrivi: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CatalogoDelleEmissioni"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CatalogoDelleEmissioni"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    emissioniDatoElimina: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InventarioDelleEmissioni"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    emissioniDatoModifica: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModificaDato"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InventarioDelleEmissioni"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    emissioniInventario: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path: {
                esercizio: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InventarioDelleEmissioni"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    emissioniChiudi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                esercizio: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InventarioDelleEmissioni"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    emissioniDatoCrea: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                esercizio: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovoDato"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InventarioDelleEmissioni"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    emissioniRiapri: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                esercizio: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MotivoDellInventario"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InventarioDelleEmissioni"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    emissioniRiporta: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                esercizio: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RiportoNelPiano"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RiportoFatto"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    estensioni: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": string[];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    riceviEvento: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                sorgente: string;
            };
            cookie?: never;
        };
        /** @description Il corpo del webhook, come l'ha firmato il mittente */
        requestBody: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EsitoRicezione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    archivio: {
        parameters: {
            query?: {
                q?: string;
                /** @description Solo le immagini. */
                immagini?: boolean;
                pagina?: number;
                dimensione?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaginaDiFile"];
                };
            };
        };
    };
    carica: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["FileDaCaricare"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FileLetto"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    leggiFile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FileLetto"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    modificaFile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModificaFile"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FileLetto"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    eliminaFile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    contenuto: {
        parameters: {
            query?: {
                larghezza?: number;
                altezza?: number;
                adatta?: "copri" | "contieni";
                formato?: "webp" | "jpeg" | "png";
                /** @description Scarica il file invece di mostrarlo. */
                scarica?: boolean;
                /** @description Sul dominio dei file (R-125), fino a quando vale la firma: secondi dal 1970. */
                scade?: number;
                /** @description Sul dominio dei file (R-125), la firma di un file riservato, che la redazione mette nel rimando. */
                firma?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": components["schemas"]["Binario"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    gruppi: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Gruppo"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    salvaGruppo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Gruppo"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Gruppo"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    eliminaGruppo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    modello: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Modello"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    salvaCartelle: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Cartella"][];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Cartella"][];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    salvaCollezione: {
        parameters: {
            query?: {
                /** @description Vero per conoscere gli effetti senza applicare la modifica. */
                prova?: boolean;
            };
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Collezione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EffettiModifica"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    eliminaCollezione: {
        parameters: {
            query?: {
                /** @description Vero per conoscere gli effetti senza applicare la modifica. */
                prova?: boolean;
            };
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EffettiModifica"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    rinominaCampo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
                campo: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovoNome"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Collezione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    salvaFlusso: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Flusso"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Flusso"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    eliminaFlusso: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    salvaLingue: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LingueDelModello"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LingueDelModello"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    ordinaCollezioni: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OrdineCollezioni"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    moduli: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ModuloInstallato"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    installaModulo: {
        parameters: {
            query?: {
                /** @description Vero per conoscere gli effetti senza applicare la modifica. */
                prova?: boolean;
            };
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Pacchetto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EffettiDelModulo"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    togliModulo: {
        parameters: {
            query?: {
                /** @description Vero per conoscere gli effetti senza applicare la modifica. */
                prova?: boolean;
            };
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EffettiDelModulo"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    personeAssegnabili: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Persona"][];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    pianoDellAlbero: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                albero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IndicatoreDelPiano"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoConfronto: {
        parameters: {
            query: {
                da: number;
                a: number;
            };
            header?: never;
            path: {
                albero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConfrontoDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoForzature: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                albero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ForzaturaDelPiano"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoRaggiungimento: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                albero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RaggiungimentoDelPiano"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoRelazione: {
        parameters: {
            query?: {
                /** @description Senza, l'ultima revisione prima della fine dell'esercizio (o l'ultima, se l'esercizio non è finito). */
                alla?: number;
            };
            header?: never;
            path: {
                albero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RelazioneDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoRevisioni: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                albero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RevisioneDelPiano"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoAllaRevisione: {
        parameters: {
            query: {
                /** @description La revisione: il piano com'era subito dopo. */
                alla: number;
            };
            header?: never;
            path: {
                albero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PianoAllaRevisione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoVariazioni: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                albero: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VariazioneDelPiano"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoVariazioneCrea: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                albero: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovaVariazioneDelPiano"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VariazioneDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoForzaturaProponi: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovaForzatura"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ForzaturaDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoForzaturaRespingi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RifiutoDellaForzatura"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ForzaturaDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoForzaturaValida: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ForzaturaDelPiano"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoIndicatoreModifica: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModificaIndicatore"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IndicatoreDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoIndicatoreChiudi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IndicatoreDelPiano"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoValoreScrivi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                periodo: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ScritturaValore"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IndicatoreDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoValoreTransita: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                periodo: number;
                /** @description proponi, valida o respingi */
                transizione: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TransizioneValore"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IndicatoreDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoIndicatori: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nodo: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IndicatoreDelPiano"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoIndicatoreCrea: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nodo: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovoIndicatore"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IndicatoreDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoNodoPeso: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nodo: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PesoDelNodo"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoStoriaDelNodo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nodo: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoriaDelNodo"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoRiporta: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RiportoPiano"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PianoRiportato"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoVariazione: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VariazioneDelPiano"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoVariazioneModifica: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModificaVariazioneDelPiano"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VariazioneDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoVariazioneApprova: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VariazioneDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoVariazioneProponi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PropostaDiVariazione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VariazioneDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoVariazioneTogli: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
                proposta: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VariazioneDelPiano"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    pianoVariazioneRespingi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RifiutoDellaVariazione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VariazioneDelPiano"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    elencoProgetti: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Progetto"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    salvaProgetto: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Progetto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Progetto"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    eliminaProgetto: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    cercaOvunque: {
        parameters: {
            query: {
                /** @description Il testo da cercare: almeno due caratteri. */
                q: string;
                /** @description Quanti risultati per collezione, al più 20 (5). */
                quanti?: number;
                /** @description Cerca nei campi traducibili in questa lingua del modello (R-134). */
                lingua?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RisultatiDellaCollezione"][];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    rischiElenco: {
        parameters: {
            query?: {
                esercizio?: string;
                albero?: string;
                nodo?: string;
                /** @description Una delle lingue del modello dei dati, per i titoli dei nodi. */
                lingua?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RischioInElenco"][];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    rischiCrea: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovoRischio"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RischioDelRegistro"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    rischiMappa: {
        parameters: {
            query: {
                esercizio: string;
                albero?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MappaDeiRischi"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    rischiMatrice: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatriceDeiRischi"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    rischiMatriceScrivi: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MatriceDeiRischi"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatriceDeiRischi"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    rischiMisuraModifica: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModificaMisura"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RischioDelRegistro"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    rischiLeggi: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RischioDelRegistro"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    rischiModifica: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModificaRischio"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RischioDelRegistro"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    rischiChiudi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MotivoDelRischio"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RischioDelRegistro"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    rischiMisuraCrea: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovaMisura"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RischioDelRegistro"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    rischiRiapri: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MotivoDelRischio"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RischioDelRegistro"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    rischiRiesame: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RiesameNuovo"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RischioDelRegistro"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    ruoli: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Ruolo"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    salvaRuolo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Ruolo"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Ruolo"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    eliminaRuolo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    salute: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Salute"];
                };
            };
        };
    };
    configurazioniSdi: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConfigurazioneSdi"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    salvaConfigurazioneSdi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                chiave: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModificaConfigurazioneSdi"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConfigurazioneSdi"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    togliConfigurazioneSdi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                chiave: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    provaConfigurazioneSdi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                chiave: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProvaCollegamento"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    tipiIntermediario: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TipoIntermediario"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ricevutaSdi: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": unknown;
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ricevutaSdiDellaSocieta: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                societa: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": unknown;
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    elencoSocieta: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Societa"][];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    salvaSocieta: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Societa"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Societa"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    eliminaSocieta: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    sorgenti: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Sorgente"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    salvaSorgente: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DatiSorgente"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Sorgente"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    eliminaSorgente: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    eventiRicevuti: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventoRicevuto"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    standardCatalogo: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CatalogoDegliStandard"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    standardCatalogoScrivi: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CatalogoDegliStandard"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CatalogoDegliStandard"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    standardRispondi: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovaRisposta"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProspettoDelloStandard"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    standardRispostaElimina: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProspettoDelloStandard"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    standardRispostaApprova: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProspettoDelloStandard"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    standardProspetto: {
        parameters: {
            query: {
                esercizio: string;
                /** @description Una delle lingue del modello dei dati, per i titoli dei requisiti. */
                lingua?: string;
            };
            header?: never;
            path: {
                standard: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProspettoDelloStandard"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    storiaCollezioneAlla: {
        parameters: {
            query: {
                /** @description La revisione: lo stato com'era subito dopo. */
                alla: number;
            };
            header?: never;
            path: {
                collezione: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ElementoAllaRevisione"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    storiaElemento: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RevisioneDiElemento"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    storiaElementoAlla: {
        parameters: {
            query: {
                /** @description La revisione: lo stato com'era subito dopo. */
                alla: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ElementoAllaRevisione"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    storiaRevisioni: {
        parameters: {
            query?: {
                /** @description Solo la revisione con questo nome. */
                nome?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Revisione"][];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    storiaRevisione: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RevisioneCompleta"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    storiaRisorsa: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                risorsa: string;
                chiave: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RevisioneDiRisorsa"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    titoli: {
        parameters: {
            query: {
                /** @description Gli id separati da virgole. */
                ids: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Titolo"][];
                };
            };
        };
    };
    tokenElenco: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Token"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    tokenCrea: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovoToken"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TokenCreato"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    tokenMiei: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Token"][];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    tokenCreaMio: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovoMioToken"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TokenCreato"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    tokenRevoca: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    utenti: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Utente"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    nuovoUtente: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovoUtente"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Utente"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    eliminaUtente: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    modificaUtente: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModificaUtente"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Utente"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    disattivaUtente: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Utente"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    riattivaUtente: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Utente"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    azzeraSecondoFattore: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Utente"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    valutazioneModelli: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ModelloDiScheda"][];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    valutazioneModelloScrivi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                nome: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModelloDiScheda"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ModelloDiScheda"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    valutazioneSchede: {
        parameters: {
            query?: {
                esercizio?: string;
                persona?: string;
                /** @description Una delle lingue del modello dei dati, per le etichette dei modelli. */
                lingua?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SchedaInElenco"][];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    valutazioneSchedaCrea: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovaScheda"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SchedaDiValutazione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    valutazioneScheda: {
        parameters: {
            query?: {
                /** @description Una delle lingue del modello; senza, la principale. */
                lingua?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SchedaDiValutazione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    valutazioneAssegna: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CorpoDellaTransizione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SchedaDiValutazione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    valutazioneChiudi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CorpoDellaTransizione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SchedaDiValutazione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    valutazioneObiettivi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ObiettivoAssegnato"][];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SchedaDiValutazione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    valutazioneRiapri: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CorpoDellaTransizione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SchedaDiValutazione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    valutazioneValuta: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CorpoDellaTransizione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SchedaDiValutazione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    valutazioneVoci: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PunteggioDellaVoce"][];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SchedaDiValutazione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    variazione: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovaVariazione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VariazioneFatta"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    leggiVersione: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VersioneLetta"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    scartaVersione: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    aggiornaVersione: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ModificaVersione"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Versione"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    promuovi: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Elemento"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
        };
    };
    vistaAggiorna: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NuovaVista"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VistaPersonale"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    vistaElimina: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    webhookElenco: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Webhook"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    webhookCrea: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DatiWebhook"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Webhook"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    webhookModifica: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DatiWebhook"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Webhook"];
                };
            };
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProblemDetail"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    webhookElimina: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    webhookConsegne: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Consegna"][];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    webhookProva: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
}
