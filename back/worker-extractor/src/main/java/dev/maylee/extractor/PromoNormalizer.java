package dev.maylee.extractor;

import dev.maylee.common.week.WeekIds;
import dev.maylee.common.events.promo.FlyerFetched;
import dev.maylee.common.events.promo.PromoItem;
import dev.maylee.llm.PromoDraft;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Ne fait pas confiance à l'IA : catégories connues, prix plausibles, pas de doublon.
 * Les promos valent aux dates du prospectus, qui ne commence pas forcément le lundi ; dates inconnues : toute la semaine.
 */
final class PromoNormalizer {

    private static final Set<String> CATEGORIES =
            Set.of("viande", "poisson", "fruits et légumes", "épicerie", "crèmerie");
    private static final BigDecimal MAX_PRICE = new BigDecimal("100");

    private PromoNormalizer() {
    }

    static List<PromoItem> normalize(List<PromoDraft> drafts, FlyerFetched flyer) {
        LocalDate monday = WeekIds.monday(flyer.weekId());
        LocalDate validFrom = flyer.validFrom() != null ? flyer.validFrom() : monday;
        LocalDate validUntil = flyer.validUntil() != null ? flyer.validUntil() : monday.plusDays(6);
        Set<String> seenNames = new HashSet<>();

        return drafts.stream()
                .filter(draft -> draft.name() != null && !draft.name().isBlank())
                .filter(draft -> draft.price() != null
                        && draft.price().signum() > 0
                        && draft.price().compareTo(MAX_PRICE) <= 0)
                .filter(draft -> seenNames.add(draft.name().trim().toLowerCase(Locale.ROOT)))
                .map(draft -> new PromoItem(
                        draft.name().trim(),
                        category(draft.category()),
                        draft.price(),
                        draft.unit(),
                        validFrom,
                        validUntil,
                        draft.requiresLidlPlus()))
                .toList();
    }

    private static String category(String raw) {
        String category = raw == null ? "" : raw.trim().toLowerCase(Locale.ROOT);
        return CATEGORIES.contains(category) ? category : "autre";
    }
}
