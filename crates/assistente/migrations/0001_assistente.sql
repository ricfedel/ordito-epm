-- L'assistente (R11): il registro delle richieste al modello. Il testo inviato e quello ricevuto non si tengono: solo
-- chi, che cosa, su che cosa, a quale modello, quanto, con quale esito.
create table assistente_richiesta (
    id         bigserial primary key,
    quando     timestamptz not null default now(),
    utente     uuid,
    compito    text not null,
    riferimento jsonb not null,
    modello    text not null,
    caratteri  int not null,
    esito      text not null check (esito in ('ok', 'errore')),
    errore     text,
    durata_ms  int not null
);
create index assistente_richiesta_quando on assistente_richiesta (quando desc);
