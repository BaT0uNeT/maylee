package dev.maylee.common.events.recipe;

import java.time.Instant;
import java.util.List;

/**
 * Les recettes de la semaine, communes à tous, ont été générées.
 * Publié par le generator dans {@code recipes.generated}, avec la semaine en clé.
 *
 * @param weekId      semaine ISO, ex. {@code 2026-W46}
 * @param recipes     recettes proposées
 * @param generatedAt moment de la génération (UTC) ; sert à ignorer une version plus ancienne
 */
public record RecipesGenerated(
        String weekId,
        List<Recipe> recipes,
        Instant generatedAt
) {
}
