-- Catégorie présélectionnée dans « Nouvelle tâche » ; au plus une par compte
alter table category add column is_default boolean not null default false;
