package dev.maylee.llm;

import java.math.BigDecimal;

/**
 * Une promo telle que l'IA l'a lue, avant vérification par le {@code PromoNormalizer}.
 */
public record PromoDraft(
        String name,
        String category,
        BigDecimal price,
        String unit,
        boolean requiresLidlPlus
) {
}
