-- Il raggiungimento (R3c): i pesi degli indicatori e dei nodi, e le forzature con il loro stato.

alter table indicatore add column peso numeric not null default 1 check (peso >= 0);

-- Il peso di un nodo fra i fratelli, nel raggiungimento del padre. Senza riga, 1.
create table peso_nodo (
    nodo uuid primary key references albero_nodo (id),
    peso numeric not null check (peso >= 0)
);

-- Una forzatura del raggiungimento di un nodo o di un indicatore: proposta col motivo, poi validata o respinta.
create table forzatura (
    id             uuid primary key,
    nodo           uuid references albero_nodo (id),
    indicatore     uuid references indicatore (id),
    -- In percentuale, da 0 a 100.
    raggiungimento numeric not null check (raggiungimento between 0 and 100),
    motivo         text not null,
    stato          text not null default 'proposta' check (stato in ('proposta', 'validata', 'respinta', 'superata')),
    -- Perché è stata respinta.
    rifiuto        text,
    creata_il      timestamptz not null default now(),
    creata_da      uuid,
    chiusa_il      timestamptz,
    chiusa_da      uuid,
    check ((nodo is null) <> (indicatore is null))
);
create index forzatura_nodo on forzatura (nodo);
create index forzatura_indicatore on forzatura (indicatore);
