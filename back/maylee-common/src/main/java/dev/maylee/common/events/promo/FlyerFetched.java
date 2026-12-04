package dev.maylee.common.events.promo;

import java.time.Instant;

/**
 * Le prospectus d'un magasin a été récupéré pour une semaine.
 * Publié par le fetcher dans {@code recipes.promos.raw}, avec la semaine en clé.
 *
 * @param weekId    semaine ISO, ex. {@code 2026-W46}
 * @param store     magasin, ex. {@code Lidl}
 * @param source    d'où vient le prospectus (nom de fichier ou URL)
 * @param content   texte brut du prospectus
 * @param fetchedAt moment de la récupération (UTC)
 */
public record FlyerFetched(
        String weekId,
        String store,
        String source,
        String content,
        Instant fetchedAt
) {
}
