package dev.maylee.common.events.price;

import java.math.BigDecimal;
import java.util.SortedSet;

/**
 * Historique des prix d'un produit, publié dans {@code recipes.prices.history} (clé : nom normalisé).
 *
 * @param product   nom normalisé, ex. {@code courgettes}
 * @param unit      unité du dernier prix, ex. {@code kg}
 * @param minPrice  prix le plus bas vu
 * @param lastPrice prix de la semaine la plus récente
 * @param lastWeek  semaine la plus récente, ex. {@code 2026-W49}
 * @param weeks     semaines où le produit était en promo ; un ensemble, pour qu'une semaine republiée ne compte pas deux fois
 */
public record PriceStats(
        String product,
        String unit,
        BigDecimal minPrice,
        BigDecimal lastPrice,
        String lastWeek,
        SortedSet<String> weeks
) {
}
