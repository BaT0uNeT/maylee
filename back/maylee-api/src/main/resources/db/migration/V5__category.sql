create table category (
    id       uuid primary key,
    user_id  uuid not null references app_user (id) on delete cascade,
    label    text not null,
    color    int  not null check (color between 1 and 8),
    position int  not null
);

create index category_user_idx on category (user_id);

-- Une tâche a toujours une catégorie
alter table task add column category_id uuid not null references category (id);
