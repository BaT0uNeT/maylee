-- Projection de recipes.suggested : la dernière version des recettes par utilisateur et semaine
create table recipe_suggestion (
    id           bigint generated always as identity primary key,
    user_id      text        not null,
    week_id      text        not null,
    recipes      jsonb       not null,
    generated_at timestamptz not null,
    updated_at   timestamptz not null,
    constraint recipe_suggestion_user_week_uk unique (user_id, week_id)
);
