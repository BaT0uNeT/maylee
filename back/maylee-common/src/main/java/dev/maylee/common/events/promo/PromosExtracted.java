package dev.maylee.common.events.promo;

import java.time.Instant;
import java.util.List;

/**
 * Les promos alimentaires d'un prospectus ont été extraites.
 * Publié par l'extractor dans {@code recipes.promos.items}, avec la semaine en clé.
 * Porte toutes les promos : un lecteur n'a besoin de rien d'autre pour travailler.
 *
 * @param weekId      semaine ISO, ex. {@code 2026-W46}
 * @param store       magasin, ex. {@code Lidl}
 * @param items       promos retenues
 * @param extractedAt moment de l'extraction (UTC)
 */
public record PromosExtracted(
        String weekId,
        String store,
        List<PromoItem> items,
        Instant extractedAt
) {
}
