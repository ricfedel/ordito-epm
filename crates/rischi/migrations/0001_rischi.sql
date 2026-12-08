-- Il registro dei rischi (R8).

-- La matrice dei rischi, dal pacchetto (`rischi.json`): le scale, le soglie dei livelli, le categorie. Una sola.
create table rischi_matrice (
    chiave      text primary key check (chiave = '*'),
    definizione jsonb not null
);

-- Un rischio, su un nodo di un albero di un esercizio. Il numero dà il codice (R-001), per esercizio. La valutazione
-- inerente sta qui; la residua è quella dell'ultimo riesame.
create table rischio (
    id                   uuid primary key,
    esercizio            uuid not null references elemento (id),
    nodo                 uuid not null references albero_nodo (id),
    numero               int not null,
    titolo               text not null,
    descrizione          text,
    categoria            text,
    probabilita          int not null check (probabilita >= 1),
    impatto              int not null check (impatto >= 1),
    probabilita_residua  int check (probabilita_residua >= 1),
    impatto_residuo      int check (impatto_residuo >= 1),
    responsabile         uuid references elemento (id),
    stato                text not null default 'aperto' check (stato in ('aperto', 'chiuso')),
    -- Perché è stato chiuso o riaperto, l'ultima volta.
    motivo               text,
    creato_il            timestamptz not null default now(),
    unique (esercizio, numero),
    check ((probabilita_residua is null) = (impatto_residuo is null))
);
create index rischio_nodo on rischio (nodo);
create index rischio_responsabile on rischio (responsabile);

-- I riesami: la valutazione residua nel tempo.
create table rischio_riesame (
    id          bigserial primary key,
    rischio     uuid not null references rischio (id),
    quando      timestamptz not null default now(),
    autore      text not null,
    probabilita int not null,
    impatto     int not null,
    nota        text
);
create index rischio_riesame_rischio on rischio_riesame (rischio);

-- Le misure di trattamento.
create table rischio_misura (
    id           uuid primary key,
    rischio      uuid not null references rischio (id),
    descrizione  text not null,
    responsabile uuid references elemento (id),
    scadenza     date,
    stato        text not null default 'da_fare' check (stato in ('da_fare', 'in_corso', 'fatta', 'annullata')),
    fatta_il     date,
    ordine       int not null
);
create index rischio_misura_rischio on rischio_misura (rischio);
create index rischio_misura_responsabile on rischio_misura (responsabile);
