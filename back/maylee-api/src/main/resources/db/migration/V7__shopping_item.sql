-- Liste de courses, une par compte ; quantité et unité facultatives
create table shopping_item (
    id         uuid primary key,
    user_id    uuid        not null references app_user (id) on delete cascade,
    name       text        not null,
    quantity   numeric,
    unit       text,
    created_at timestamptz not null
);

create index shopping_item_user_idx on shopping_item (user_id);
