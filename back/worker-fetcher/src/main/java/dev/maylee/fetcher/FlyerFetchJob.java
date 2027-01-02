package dev.maylee.fetcher;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.time.LocalDate;
import java.util.concurrent.TimeUnit;

import org.apache.kafka.clients.producer.RecordMetadata;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import dev.maylee.common.kafka.Topics;
import dev.maylee.common.week.WeekIds;
import dev.maylee.common.events.promo.FlyerFetched;

/**
 * Publie le prospectus de la semaine dans {@code recipes.promos.raw}, puis le programme s'arrête.
 * Semaine : variable {@code FLYER_WEEK} (ex. {@code 2026-W46}), sinon la semaine en cours.
 * Prospectus : variable {@code FLYER_SOURCE} ({@code online} par défaut, {@code sample} ou {@code file}).
 */
@Component
class FlyerFetchJob implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(FlyerFetchJob.class);

    private final KafkaTemplate<String, FlyerFetched> kafkaTemplate;
    private final LidlFlyerClient lidlFlyerClient;
    private final String week;
    private final FlyerSource source;
    private final String file;

    FlyerFetchJob(KafkaTemplate<String, FlyerFetched> kafkaTemplate, LidlFlyerClient lidlFlyerClient,
                  @Value("${FLYER_WEEK:}") String week,
                  @Value("${FLYER_SOURCE:online}") FlyerSource source, @Value("${FLYER_FILE:}") String file) {
        this.kafkaTemplate = kafkaTemplate;
        this.lidlFlyerClient = lidlFlyerClient;
        this.week = week;
        this.source = source;
        this.file = file;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        String weekId = week.isBlank() ? WeekIds.current() : week;
        FlyerFetched event = switch (source) {
            case ONLINE -> fetchOnline(weekId);
            case SAMPLE -> event(weekId, "flyer-sample.txt",
                    new ClassPathResource("flyer-sample.txt").getContentAsString(StandardCharsets.UTF_8), null, null);
            case FILE -> event(weekId, Path.of(file).getFileName().toString(),
                    FileFlyerSource.read(Path.of(file)), null, null);
        };
        log.info("Prospectus {} lu : {} caractères", event.source(), event.content().length());

        // On attend l'accusé de réception : en cas d'échec, l'exception fait finir le programme en erreur.
        // le 2e argument est la clé. Une même semaine tombe donc toujours dans la même partition
        RecordMetadata metadata = kafkaTemplate.send(Topics.PROMOS_RAW, weekId, event)
                .get(30, TimeUnit.SECONDS)
                .getRecordMetadata();

        log.info("Prospectus {} publié : partition {}, offset {}", weekId, metadata.partition(), metadata.offset());
    }

    private FlyerFetched fetchOnline(String weekId) throws IOException, InterruptedException {
        LidlFlyerClient.Flyer flyer = lidlFlyerClient.find(weekId);
        log.info("Catalogue « {} » choisi pour {}, téléchargement de {}", flyer.name(), weekId, flyer.pdfUrl());
        Path pdf = Files.createTempFile("flyer-lidl-", ".pdf");
        try {
            lidlFlyerClient.download(flyer, pdf);
            return event(weekId, flyer.pdfUrl().toString(), FileFlyerSource.read(pdf),
                    flyer.offerStartDate(), flyer.offerEndDate());
        } finally {
            Files.delete(pdf);
        }
    }

    private static FlyerFetched event(String weekId, String source, String content,
                                      LocalDate validFrom, LocalDate validUntil) {
        return new FlyerFetched(weekId, "Lidl", source, content, Instant.now(), validFrom, validUntil);
    }
}
