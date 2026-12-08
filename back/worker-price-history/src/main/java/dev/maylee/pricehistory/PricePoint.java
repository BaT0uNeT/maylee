package dev.maylee.pricehistory;

import dev.maylee.common.events.promo.PromoItem;

/**
 * Une promo avec sa semaine : ce qui transite entre le découpage du prospectus et l'agrégation.
 */
record PricePoint(String weekId, PromoItem item) {
}
