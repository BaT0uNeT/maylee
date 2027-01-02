package dev.maylee.common.kafka;

import java.util.List;

/**
 * Noms des topics Kafka partagés par tous les programmes.
 * Ce sont des constantes pour pouvoir les utiliser dans les annotations ({@code @KafkaListener}).
 */
public final class Topics {

    /** Demandes de prospectus : tout le reste de la chaîne suit. */
    public static final String FETCH_REQUESTED = "recipes.fetch.requested";

    /** Prospectus bruts, un message par semaine. */
    public static final String PROMOS_RAW = "recipes.promos.raw";

    /** Promos alimentaires extraites, un message par semaine. Gardé un an (historique des prix). */
    public static final String PROMOS_ITEMS = "recipes.promos.items";

    /** Recettes de la semaine, communes à tous, un message par semaine. */
    public static final String GENERATED = "recipes.generated";

    /** Historique des prix par produit, compacté : la dernière valeur de chaque clé. */
    public static final String PRICES_HISTORY = "recipes.prices.history";

    /** Topics lus par un listener, donc qui ont une DLT. */
    public static final List<String> CONSUMED = List.of(FETCH_REQUESTED, PROMOS_RAW, PROMOS_ITEMS, GENERATED);

    private Topics() {
    }

    /** Topic où sont mis de côté les messages en échec, ex. {@code recipes.generated.DLT}. */
    public static String dlt(String topic) {
        return topic + ".DLT";
    }
}
