package dev.maylee.common.events.promo;

import java.time.Instant;

/**
 * Le prospectus d'une semaine est demandé.
 * Publié par l'API ou par le fetcher lui-même, chaque jeudi, dans {@code recipes.fetch.requested}, avec la semaine en clé.
 *
 * @param weekId      semaine ISO, ex. {@code 2026-W46}
 * @param requestedAt moment de la demande (UTC)
 */
public record FetchRequested(String weekId, Instant requestedAt) {
}
