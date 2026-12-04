package dev.maylee.common.events.recipe;

import java.math.BigDecimal;

/**
 * Un ingrédient d'une recette.
 *
 * @param name     nom, ex. {@code Courgettes}
 * @param quantity quantité, ex. {@code 500}
 * @param unit     unité, ex. {@code g}
 * @param onPromo  vient d'une promo de la semaine
 */
public record Ingredient(
        String name,
        BigDecimal quantity,
        String unit,
        boolean onPromo
) {
}
