package dev.maylee.fetcher;

/**
 * D'où vient le prospectus à publier.
 */
enum FlyerSource {
    /** Catalogue en ligne de Lidl. */
    ONLINE,
    /** Prospectus d'exemple des ressources. */
    SAMPLE,
    /** PDF local, au chemin donné par {@code FLYER_FILE}. */
    FILE
}
