package dev.maylee.pricehistory;

import java.text.Normalizer;
import java.util.Locale;

/**
 * Clé d'un produit : son nom sans majuscules, accents ni ponctuation, pour que
 * « Courgettes », « courgettes » et « Courgettes ! » d'une semaine à l'autre tombent sur la même clé.
 */
final class ProductKeys {

    private ProductKeys() {
    }

    static String normalize(String name) {
        return Normalizer.normalize(name, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9%]+", " ")
                .trim();
    }
}
