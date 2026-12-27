-- Comptes ; app_user car user est un mot réservé de Postgres
create table app_user (
    id            uuid primary key,
    username      text        not null,
    password_hash text        not null,
    created_at    timestamptz not null
);

-- « Liam » et « liam » sont le même compte
create unique index app_user_username_uk on app_user (upper(username));

-- Un appareil connecté = une ligne ; la supprimer le déconnecte
create table user_session (
    token_hash text primary key,
    user_id    uuid        not null references app_user (id) on delete cascade,
    created_at timestamptz not null
);

create index user_session_user_idx on user_session (user_id);
