package dev.maylee.common.events.recipe;

import java.time.Instant;
import java.util.List;

/**
 * Les recettes d'un utilisateur pour une semaine ont été générées.
 * Publié par le generator dans {@code recipes.suggested}, avec l'utilisateur en clé.
 *
 * @param weekId      semaine ISO, ex. {@code 2026-W46}
 * @param userId      utilisateur, ex. {@code liam}
 * @param recipes     recettes proposées
 * @param generatedAt moment de la génération (UTC) ; sert à ignorer une version plus ancienne
 */
public record RecipesSuggested(
        String weekId,
        String userId,
        List<Recipe> recipes,
        Instant generatedAt
) {
}
