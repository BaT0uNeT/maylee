package dev.maylee.pricehistory;

import dev.maylee.common.events.price.PriceStats;
import java.util.TreeSet;

/**
 * Ajoute une promo aux statistiques d'un produit. Relire une semaine déjà vue ne change rien
 * (à prix égal), et une semaine plus ancienne ne remplace pas le dernier prix.
 */
final class PriceStatsCalculator {

    private PriceStatsCalculator() {
    }

    // Fiche de départ d'un produit jamais vu
    static PriceStats empty() {
        return new PriceStats(null, null, null, null, null, new TreeSet<>());
    }

    // Appelée par Kafka Streams pour chaque promo : fiche actuelle + promo → nouvelle fiche
    static PriceStats add(String product, PricePoint point, PriceStats stats) {
        // Un ensemble : ajouter S48 une 2e fois ne change rien
        TreeSet<String> weeks = new TreeSet<>(stats.weeks());
        weeks.add(point.weekId());

        // Le plus petit prix entre l'ancien minimum et cette promo
        var price = point.item().price();
        var minPrice = stats.minPrice() == null || price.compareTo(stats.minPrice()) < 0 ? price : stats.minPrice();

        // Le « dernier prix » ne bouge que si la promo est d'une semaine au moins aussi récente (2026-W48 se compare en texte)
        boolean newer = stats.lastWeek() == null || point.weekId().compareTo(stats.lastWeek()) >= 0;
        return newer
                ? new PriceStats(product, point.item().unit(), minPrice, price, point.weekId(), weeks)
                : new PriceStats(product, stats.unit(), minPrice, stats.lastPrice(), stats.lastWeek(), weeks);
    }
}
