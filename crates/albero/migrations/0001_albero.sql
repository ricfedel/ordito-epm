-- Gli alberi di EPM (R1b). I nomi non portano lo schema: le tabelle finiscono in `epm_motore`, con quelle del motore.

-- I tipi d'albero con la loro scala: per ogni gradino le collezioni, i campi riportati all'esercizio nuovo.
create table albero_tipo (
    nome        text primary key,
    definizione jsonb not null
);

-- Un albero per tipo ed esercizio.
create table albero (
    id         uuid primary key,
    tipo       text not null references albero_tipo (nome),
    esercizio  uuid not null references elemento (id),
    -- Il numero del prossimo codice interno dato dal server.
    prossimo   integer not null default 0,
    creato_il  timestamptz not null default now(),
    unique (tipo, esercizio)
);

-- Un nodo porta un elemento, uno solo, e un elemento sta in un nodo solo. Il codice interno non cambia; posizione
-- (`001.002`), percorso (gli id dalla radice al nodo) e profondità si ricavano da padre e ordine.
create table albero_nodo (
    id         uuid primary key,
    albero     uuid not null references albero (id),
    padre      uuid references albero_nodo (id),
    elemento   uuid not null unique references elemento (id),
    codice     text not null,
    ordine     integer not null,
    posizione  text not null,
    percorso   uuid[] not null,
    profondita integer not null,
    chiuso_il  timestamptz,
    unique (albero, codice)
);
create index albero_nodo_posizione on albero_nodo (albero, posizione);
create index albero_nodo_padre on albero_nodo (padre, ordine);
create index albero_nodo_percorso on albero_nodo using gin (percorso);
