-- Le variazioni del piano (R3b): un pacchetto di proposte su un albero, approvate insieme in una revisione con nome e
-- atto, o respinte col motivo. Finché la variazione è aperta il piano in vigore non cambia.

create table variazione (
    id          uuid primary key,
    albero      uuid not null references albero (id),
    numero      integer not null,
    nome        text not null unique,
    atto        text,
    stato       text not null default 'aperta' check (stato in ('aperta', 'approvata', 'respinta')),
    -- Perché è stata respinta.
    motivo      text,
    creata_il   timestamptz not null default now(),
    creata_da   uuid,
    chiusa_il   timestamptz,
    chiusa_da   uuid,
    -- La revisione che l'ha applicata.
    revisione   bigint,
    unique (albero, numero)
);

-- Una proposta: che cosa cambia, come la chiede il contratto (`PropostaDiVariazione`).
create table variazione_proposta (
    id         uuid primary key,
    variazione uuid not null references variazione (id),
    ordine     integer not null,
    proposta   jsonb not null,
    unique (variazione, ordine)
);
