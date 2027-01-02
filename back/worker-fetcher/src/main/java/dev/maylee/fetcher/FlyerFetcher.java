package dev.maylee.fetcher;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.time.LocalDate;
import java.util.concurrent.TimeUnit;

import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.producer.RecordMetadata;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import dev.maylee.common.kafka.Topics;
import dev.maylee.common.events.promo.FetchRequested;
import dev.maylee.common.events.promo.FlyerFetched;

/**
 * Pour chaque demande, récupère le prospectus de la semaine et le publie dans {@code recipes.promos.raw}.
 * Prospectus : variable {@code FLYER_SOURCE} ({@code online} par défaut, {@code sample} ou {@code file}).
 */
@Component
class FlyerFetcher {

    private static final Logger log = LoggerFactory.getLogger(FlyerFetcher.class);

    private final KafkaTemplate<String, FlyerFetched> kafkaTemplate;
    private final LidlFlyerClient lidlFlyerClient;
    private final FlyerSource source;
    private final String file;

    FlyerFetcher(KafkaTemplate<String, FlyerFetched> kafkaTemplate, LidlFlyerClient lidlFlyerClient,
                 @Value("${FLYER_SOURCE:online}") FlyerSource source, @Value("${FLYER_FILE:}") String file) {
        this.kafkaTemplate = kafkaTemplate;
        this.lidlFlyerClient = lidlFlyerClient;
        this.source = source;
        this.file = file;
    }

    @KafkaListener(
            topics = Topics.FETCH_REQUESTED,
            groupId = "flyer-fetcher",
            properties = "spring.json.value.default.type=dev.maylee.common.events.promo.FetchRequested")
    void onFetchRequested(ConsumerRecord<String, FetchRequested> record) throws Exception {
        String weekId = record.value().weekId();
        log.info("Prospectus {} demandé (partition {}, offset {})", weekId, record.partition(), record.offset());
        FlyerFetched event = switch (source) {
            case ONLINE -> fetchOnline(weekId);
            case SAMPLE -> event(weekId, "flyer-sample.txt",
                    new ClassPathResource("flyer-sample.txt").getContentAsString(StandardCharsets.UTF_8), null, null);
            case FILE -> event(weekId, Path.of(file).getFileName().toString(),
                    FileFlyerSource.read(Path.of(file)), null, null);
        };
        log.info("Prospectus {} lu : {} caractères", event.source(), event.content().length());

        // On attend l'accusé de réception : en cas d'échec, l'exception fait retenter la demande.
        // Le 2e argument est la clé : une même semaine tombe toujours dans la même partition.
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
