-- Il piano di EPM (R2): gli indicatori stanno sui nodi degli alberi, i valori sono uno per periodo dell'anno. I nomi
-- non portano lo schema: le tabelle finiscono in `epm_motore`, con quelle del motore e degli alberi.

create table indicatore (
    id          uuid primary key,
    nodo        uuid not null references albero_nodo (id),
    codice      text not null,
    nome        text not null,
    unita       text not null default '',
    andamento   text not null check (andamento in ('crescente', 'decrescente', 'stabile')),
    periodicita text not null check (periodicita in ('annuale', 'semestrale', 'trimestrale', 'mensile')),
    decimali    smallint not null default 0 check (decimali between 0 and 6),
    base        numeric,
    -- Quanto si può stare dal target senza esserne fuori.
    tolleranza  numeric not null default 0 check (tolleranza >= 0),
    ordine      integer not null,
    chiuso_il   timestamptz,
    unique (nodo, codice)
);

-- Lo stato sta sul valore: in lavorazione, proposto, validato, respinto (col motivo).
create table valore (
    indicatore    uuid not null references indicatore (id),
    periodo       smallint not null,
    target        numeric,
    consuntivo    numeric,
    motivazione   text,
    stato         text not null default 'in_lavorazione' check (stato in ('in_lavorazione', 'proposto', 'validato', 'respinto')),
    motivo        text,
    modificato_il timestamptz not null default now(),
    modificato_da uuid,
    primary key (indicatore, periodo)
);
