package dev.maylee.extractor;

import dev.maylee.common.week.WeekIds;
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
 * Les promos valent du lundi au dimanche de la semaine.
 */
final class PromoNormalizer {

    private static final Set<String> CATEGORIES =
            Set.of("viande", "poisson", "fruits et légumes", "épicerie", "crèmerie");
    private static final BigDecimal MAX_PRICE = new BigDecimal("100");

    private PromoNormalizer() {
    }

    static List<PromoItem> normalize(List<PromoDraft> drafts, String weekId) {
        LocalDate monday = WeekIds.monday(weekId);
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
                        monday,
                        monday.plusDays(6),
                        draft.requiresLidlPlus()))
                .toList();
    }

    private static String category(String raw) {
        String category = raw == null ? "" : raw.trim().toLowerCase(Locale.ROOT);
        return CATEGORIES.contains(category) ? category : "autre";
    }
}
