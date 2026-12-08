package dev.maylee.fetcher;

import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.Instant;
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
 * Prospectus : PDF de {@code FLYER_FILE}, sinon l'exemple des ressources.
 */
@Component
class FlyerFetchJob implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(FlyerFetchJob.class);

    private final KafkaTemplate<String, FlyerFetched> kafkaTemplate;
    private final String week;
    private final String file;

    FlyerFetchJob(KafkaTemplate<String, FlyerFetched> kafkaTemplate, @Value("${FLYER_WEEK:}") String week,
                  @Value("${FLYER_FILE:}") String file) {
        this.kafkaTemplate = kafkaTemplate;
        this.week = week;
        this.file = file;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        String weekId = week.isBlank() ? WeekIds.current() : week;
        String source = file.isBlank() ? "flyer-sample.txt" : Path.of(file).getFileName().toString();
        String content = file.isBlank()
                ? new ClassPathResource("flyer-sample.txt").getContentAsString(StandardCharsets.UTF_8)
                : FileFlyerSource.read(Path.of(file));
        log.info("Prospectus {} lu : {} caractères", source, content.length());
        FlyerFetched event = new FlyerFetched(weekId, "Lidl", source, content, Instant.now());

        // On attend l'accusé de réception : en cas d'échec, l'exception fait finir le programme en erreur.
        // le 2e argument est la clé. Une même semaine tombe donc toujours dans la même partition
        RecordMetadata metadata = kafkaTemplate.send(Topics.PROMOS_RAW, weekId, event)
                .get(30, TimeUnit.SECONDS)
                .getRecordMetadata();

        log.info("Prospectus {} publié : partition {}, offset {}", weekId, metadata.partition(), metadata.offset());
    }
}
