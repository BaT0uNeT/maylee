package dev.maylee.common.events.promo;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Un produit en promo dans un prospectus.
 *
 * @param name             nom du produit, ex. {@code Filet de poulet}
 * @param category         catégorie normalisée, ex. {@code viande}
 * @param price            prix en euros
 * @param unit             quantité vendue à ce prix, ex. {@code kg}, {@code 500 g}
 * @param validFrom        premier jour de la promo
 * @param validUntil       dernier jour de la promo
 * @param requiresLidlPlus prix réservé aux porteurs de la carte Lidl Plus
 */
public record PromoItem(
        String name,
        String category,
        BigDecimal price,
        String unit,
        LocalDate validFrom,
        LocalDate validUntil,
        boolean requiresLidlPlus
) {
}
