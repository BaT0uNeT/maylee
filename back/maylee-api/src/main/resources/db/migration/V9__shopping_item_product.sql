-- Un article pointe vers son produit au lieu de recopier son nom
alter table shopping_item add column product_id uuid;

-- Articles déjà saisis sans produit du même nom : le créer
insert into product (user_id, name)
select distinct i.user_id, i.name
from shopping_item i
where not exists (
    select 1 from product p
    where (p.user_id is null or p.user_id = i.user_id) and lower(p.name) = lower(i.name)
);

update shopping_item i set product_id = (
    select p.id from product p
    where (p.user_id is null or p.user_id = i.user_id) and lower(p.name) = lower(i.name)
    limit 1
);

alter table shopping_item
    alter column product_id set not null,
    add constraint shopping_item_product_fk foreign key (product_id) references product (id),
    drop column name;
