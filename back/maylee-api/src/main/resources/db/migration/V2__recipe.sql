-- Projection de recipes.generated : une ligne par recette ; recettes communes à tous (K10)
drop table recipe_suggestion;

create table recipe (
    id           text primary key,
    week_id      text        not null,
    position     int         not null,
    title        text        not null,
    servings     int         not null,
    prep_minutes int         not null,
    ingredients  jsonb       not null,
    steps        jsonb       not null,
    promos       jsonb       not null,
    generated_at timestamptz not null,
    updated_at   timestamptz not null
);

create index recipe_week_idx on recipe (week_id);
