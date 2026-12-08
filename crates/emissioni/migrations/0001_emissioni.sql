-- La carbon footprint (R9).

-- Il catalogo delle fonti di emissione, dal pacchetto (`emissioni.json`): i fattori per anno. Uno solo.
create table emissioni_catalogo (
    chiave      text primary key check (chiave = '*'),
    definizione jsonb not null
);

-- L'inventario di un esercizio: senza riga è aperto. Chiuso, i suoi dati non cambiano.
create table emissioni_inventario (
    esercizio uuid primary key references elemento (id),
    stato     text not null default 'aperto' check (stato in ('aperto', 'chiuso')),
    -- Perché è stato riaperto, l'ultima volta.
    motivo    text,
    chiuso_il timestamptz
);

-- Un dato di attività: quanto di una fonte, in un esercizio, per una struttura (un nodo) e un mese, se si sanno.
create table emissioni_dato (
    id        uuid primary key,
    esercizio uuid not null references elemento (id),
    fonte     text not null,
    struttura uuid references albero_nodo (id),
    mese      smallint check (mese between 1 and 12),
    quantita  numeric not null check (quantita >= 0),
    nota      text,
    creato_il timestamptz not null default now()
);
create index emissioni_dato_esercizio on emissioni_dato (esercizio);
create index emissioni_dato_fonte on emissioni_dato (fonte);
