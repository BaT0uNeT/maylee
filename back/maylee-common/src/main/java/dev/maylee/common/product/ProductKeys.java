package dev.maylee.common.product;

import java.text.Normalizer;
import java.util.Locale;

/**
 * Clé d'un produit : son nom sans majuscules, accents ni ponctuation, pour que
 * « Courgettes », « courgettes » et « Courgettes ! » tombent sur la même clé.
 */
public final class ProductKeys {

    private ProductKeys() {
    }

    public static String normalize(String name) {
        return Normalizer.normalize(name, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replace("œ", "oe")
                .replaceAll("[^a-z0-9%]+", " ")
                .trim();
    }
}
