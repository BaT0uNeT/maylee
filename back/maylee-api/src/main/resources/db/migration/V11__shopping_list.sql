-- Listes de courses, propres à chaque compte
create table shopping_list (
    id         uuid primary key default gen_random_uuid(),
    user_id    uuid        not null references app_user (id) on delete cascade,
    name       text        not null,
    created_at timestamptz not null default now()
);

create index shopping_list_user_idx on shopping_list (user_id);

insert into shopping_list (user_id, name)
select id, 'Courses' from app_user;

-- Un article appartient à une liste, qui appartient à un compte
alter table shopping_item add column shopping_list_id uuid references shopping_list (id) on delete cascade;

update shopping_item i set shopping_list_id = (select l.id from shopping_list l where l.user_id = i.user_id);

alter table shopping_item
    alter column shopping_list_id set not null,
    drop column user_id;

create index shopping_item_list_idx on shopping_item (shopping_list_id);

-- Vérifié en fin de transaction : supprimer un compte efface ses produits avant ses articles
alter table shopping_item alter constraint shopping_item_product_fk deferrable initially deferred;
