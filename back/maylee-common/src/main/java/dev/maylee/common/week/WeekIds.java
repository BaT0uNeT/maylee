package dev.maylee.common.week;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.IsoFields;

/**
 * Identifiants de semaine au format ISO ({@code 2026-W46}), calculés en heure de Paris.
 */
public final class WeekIds {

    private static final ZoneId PARIS = ZoneId.of("Europe/Paris");

    private WeekIds() {
    }

    /**
     * Semaine en cours (lundi → dimanche).
     * Le 1er janvier peut appartenir à la semaine 53 de l'année d'avant.
     */
    public static String current() {
        LocalDate today = LocalDate.now(PARIS);
        return "%d-W%02d".formatted(
                today.get(IsoFields.WEEK_BASED_YEAR),
                today.get(IsoFields.WEEK_OF_WEEK_BASED_YEAR));
    }

    /**
     * Lundi d'une semaine, ex. {@code 2026-W46} → 09/11/2026.
     */
    public static LocalDate monday(String weekId) {
        String[] parts = weekId.split("-W");
        // Le 4 janvier est toujours dans la semaine 1 de son année ISO
        return LocalDate.of(Integer.parseInt(parts[0]), 1, 4)
                .with(IsoFields.WEEK_OF_WEEK_BASED_YEAR, Integer.parseInt(parts[1]))
                .with(DayOfWeek.MONDAY);
    }
}
