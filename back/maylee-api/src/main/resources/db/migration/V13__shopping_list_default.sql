-- Liste des articles par défaut, une par compte ; cachée de « Mes listes »
alter table shopping_list add column is_default boolean not null default false;

create unique index shopping_list_default_uk on shopping_list (user_id) where is_default;

insert into shopping_list (user_id, name, is_default)
select id, 'Articles par défaut', true from app_user;
