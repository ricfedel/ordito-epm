-- Gli standard di rendicontazione (R10).

-- Il catalogo degli standard coi loro requisiti, dal pacchetto (`standard.json`). Uno solo.
create table standard_catalogo (
    chiave      text primary key check (chiave = '*'),
    definizione jsonb not null
);

-- La risposta a un requisito di uno standard in un esercizio: da un indicatore del piano, dall'inventario delle
-- emissioni, in testo, o omessa col motivo (il testo).
create table standard_risposta (
    id           uuid primary key,
    esercizio    uuid not null references elemento (id),
    standard     text not null,
    requisito    text not null,
    fonte        text not null check (fonte in ('indicatore', 'emissioni', 'testo', 'omesso')),
    indicatore   uuid references indicatore (id),
    misura       text check (misura in ('totale', 'scope1', 'scope2', 'scope3')),
    testo        text,
    stato        text not null default 'da_rivedere' check (stato in ('da_rivedere', 'approvata')),
    approvata_da uuid,
    approvata_il timestamptz,
    unique (esercizio, standard, requisito),
    check ((fonte = 'indicatore') = (indicatore is not null)),
    check ((fonte = 'emissioni') = (misura is not null)),
    check (fonte not in ('testo', 'omesso') or testo is not null)
);
create index standard_risposta_esercizio on standard_risposta (esercizio, standard);
