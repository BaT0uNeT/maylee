-- date et start_time : jour et heure locaux, sans fuseau horaire
create table task (
    id          uuid primary key,
    user_id     uuid        not null references app_user (id) on delete cascade,
    title       text        not null,
    description text,
    date        date        not null,
    start_time  time,
    priority    text        not null check (priority in ('HIGH', 'MEDIUM', 'LOW')),
    done        boolean     not null,
    position    int         not null,
    created_at  timestamptz not null
);

create index task_user_date_idx on task (user_id, date);
