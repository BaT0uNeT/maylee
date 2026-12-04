package dev.maylee.common.events.recipe;

import java.util.List;

/**
 * Une recette proposée.
 *
 * @param id          identifiant stable de la recette
 * @param title       titre, ex. {@code Poulet aux courgettes}
 * @param servings    nombre de portions
 * @param prepMinutes temps de préparation en minutes
 * @param ingredients ingrédients avec quantités
 * @param steps       étapes de préparation, dans l'ordre
 * @param promos      noms des produits en promo utilisés
 */
public record Recipe(
        String id,
        String title,
        int servings,
        int prepMinutes,
        List<Ingredient> ingredients,
        List<String> steps,
        List<String> promos
) {
}
