-- La valutazione individuale (R7).

-- I modelli di scheda, dal pacchetto (`valutazione.json`): la definizione intera, come i tipi d'albero.
create table valutazione_modello (
    nome        text primary key,
    definizione jsonb not null
);

-- Una scheda: di una persona, in un esercizio, con un modello e un valutatore. Persona, valutatore ed esercizio sono
-- elementi del modulo dell'ente: le regole della valutazione non li lasciano eliminare finché una scheda li cita.
create table scheda (
    id         uuid primary key,
    modello    text not null references valutazione_modello (nome),
    esercizio  uuid not null references elemento (id),
    persona    uuid not null references elemento (id),
    valutatore uuid not null references elemento (id),
    stato      text not null default 'bozza' check (stato in ('bozza', 'assegnata', 'valutata', 'chiusa')),
    -- Fissato alla valutazione, da 0 a 100.
    punteggio  numeric check (punteggio between 0 and 100),
    -- Del valutatore, alla valutazione; del valutato, alla presa visione; l'ultima riapertura.
    nota       text,
    commento   text,
    motivo     text,
    creata_il  timestamptz not null default now(),
    unique (modello, esercizio, persona),
    check (persona <> valutatore)
);
create index scheda_esercizio on scheda (esercizio);
create index scheda_persona on scheda (persona);
create index scheda_valutatore on scheda (valutatore);

-- Gli obiettivi assegnati: nodi del piano dell'esercizio, col loro peso. Il raggiungimento si fissa alla valutazione.
create table scheda_obiettivo (
    scheda         uuid not null references scheda (id),
    nodo           uuid not null references albero_nodo (id),
    peso           numeric not null check (peso > 0),
    raggiungimento numeric check (raggiungimento between 0 and 100),
    ordine         int not null,
    primary key (scheda, nodo)
);

-- I punteggi delle voci (i comportamenti) dati dal valutatore.
create table scheda_voce (
    scheda    uuid not null references scheda (id),
    codice    text not null,
    punteggio numeric not null,
    nota      text,
    primary key (scheda, codice)
);
