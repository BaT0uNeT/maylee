package dev.maylee.fetcher;

import dev.maylee.common.week.WeekIds;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandler;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.file.Path;
import java.time.Duration;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

/**
 * Catalogues en ligne de Lidl France, lus dans l'API (non documentée) de la page « Catalogues » de lidl.fr.
 */
@Component
class LidlFlyerClient {

    // Écarte « Les Exclus Web », sans promo alimentaire en magasin
    private static final String WEEKLY_PROMOS = "Les promos de la semaine";

    private final HttpClient httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    private final JsonMapper jsonMapper;
    private final URI overviewUrl;

    LidlFlyerClient(JsonMapper jsonMapper, @Value("${maylee.lidl.overview-url}") URI overviewUrl) {
        this.jsonMapper = jsonMapper;
        this.overviewUrl = overviewUrl;
    }

    record Overview(List<Category> categories) {
    }

    record Category(List<Subcategory> subcategories) {
    }

    record Subcategory(String name, List<Flyer> flyers) {
    }

    record Flyer(String name, URI pdfUrl, LocalDate offerStartDate, LocalDate offerEndDate) {
    }

    /**
     * Un catalogue ne commence pas forcément le lundi (ex. du jeudi au mercredi) et peut donc chevaucher deux semaines :
     * on prend celui qui couvre le plus de jours de la semaine demandée.
     */
    Flyer find(String weekId) throws IOException, InterruptedException {
        Overview overview = jsonMapper.readValue(get(overviewUrl, BodyHandlers.ofString()), Overview.class);
        LocalDate monday = WeekIds.monday(weekId);
        return overview.categories().stream()
                .flatMap(category -> category.subcategories().stream())
                .filter(subcategory -> WEEKLY_PROMOS.equals(subcategory.name()))
                .flatMap(subcategory -> subcategory.flyers().stream())
                .filter(flyer -> coveredDays(flyer, monday) > 0)
                .max(Comparator.comparingLong(flyer -> coveredDays(flyer, monday)))
                .orElseThrow(() -> new IllegalStateException("Aucun catalogue Lidl en ligne pour " + weekId));
    }

    void download(Flyer flyer, Path target) throws IOException, InterruptedException {
        get(flyer.pdfUrl(), BodyHandlers.ofFile(target));
    }

    private static long coveredDays(Flyer flyer, LocalDate monday) {
        LocalDate sunday = monday.plusDays(6);
        LocalDate first = flyer.offerStartDate().isAfter(monday) ? flyer.offerStartDate() : monday;
        LocalDate last = flyer.offerEndDate().isBefore(sunday) ? flyer.offerEndDate() : sunday;
        return ChronoUnit.DAYS.between(first, last) + 1;
    }

    private <T> T get(URI uri, BodyHandler<T> bodyHandler) throws IOException, InterruptedException {
        HttpRequest request = HttpRequest.newBuilder(uri).timeout(Duration.ofMinutes(5)).build();
        HttpResponse<T> response = httpClient.send(request, bodyHandler);
        if (response.statusCode() != 200) {
            throw new IOException("HTTP " + response.statusCode() + " sur " + uri);
        }
        return response.body();
    }
}
