package dev.maylee.common.events.recipe;

import dev.maylee.common.events.promo.PromoItem;
import java.time.Instant;
import java.util.List;

/**
 * Demande de recettes pour un utilisateur et une semaine (une demande de travail, pas un fait).
 * Publiée par le planner dans {@code recipes.requests}, avec l'utilisateur en clé.
 *
 * @param weekId      semaine ISO, ex. {@code 2026-W46}
 * @param userId      utilisateur, ex. {@code liam}
 * @param servings    nombre de portions par recette
 * @param recipeCount nombre de recettes voulues
 * @param promos      promos de la semaine à utiliser
 * @param requestedAt moment de la demande (UTC)
 */
public record RecipeRequest(
        String weekId,
        String userId,
        int servings,
        int recipeCount,
        List<PromoItem> promos,
        Instant requestedAt
) {
}
