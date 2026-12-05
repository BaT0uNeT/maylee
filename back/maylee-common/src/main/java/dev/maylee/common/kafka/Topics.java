package dev.maylee.common.kafka;

import java.util.List;

/**
 * Noms des topics Kafka partagés par tous les programmes.
 * Ce sont des constantes pour pouvoir les utiliser dans les annotations ({@code @KafkaListener}).
 */
public final class Topics {

    /** Prospectus bruts, un message par semaine. */
    public static final String PROMOS_RAW = "recipes.promos.raw";

    /** Promos alimentaires extraites, un message par semaine. Gardé un an (historique des prix). */
    public static final String PROMOS_ITEMS = "recipes.promos.items";

    /** Demandes de recettes, une par utilisateur et par semaine. */
    public static final String REQUESTS = "recipes.requests";

    /** Recettes générées, un message par utilisateur et par semaine. */
    public static final String SUGGESTED = "recipes.suggested";

    /** Topics lus par un listener, donc qui ont une DLT. */
    public static final List<String> CONSUMED = List.of(PROMOS_RAW, PROMOS_ITEMS, REQUESTS, SUGGESTED);

    private Topics() {
    }

    /** Topic où sont mis de côté les messages en échec, ex. {@code recipes.requests.DLT}. */
    public static String dlt(String topic) {
        return topic + ".DLT";
    }
}
