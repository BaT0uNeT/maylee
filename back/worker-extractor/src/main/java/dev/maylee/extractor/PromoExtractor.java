package dev.maylee.extractor;

import dev.maylee.common.kafka.NonRetryableException;
import dev.maylee.common.kafka.Topics;
import dev.maylee.common.events.promo.FlyerFetched;
import dev.maylee.common.events.promo.PromoItem;
import dev.maylee.common.events.promo.PromosExtracted;
import dev.maylee.llm.LlmClient;
import java.time.Instant;
import java.util.List;
import java.util.concurrent.TimeUnit;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.producer.RecordMetadata;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

/**
 * Lit un prospectus, en extrait les promos alimentaires et les publie dans {@code recipes.promos.items}.
 */
@Component
class PromoExtractor {

    private static final Logger log = LoggerFactory.getLogger(PromoExtractor.class);

    private final LlmClient llmClient;
    private final KafkaTemplate<String, PromosExtracted> kafkaTemplate;

    PromoExtractor(LlmClient llmClient, KafkaTemplate<String, PromosExtracted> kafkaTemplate) {
        this.llmClient = llmClient;
        this.kafkaTemplate = kafkaTemplate;
    }

    @KafkaListener(
            topics = Topics.PROMOS_RAW,
            groupId = "promo-extractor",
            properties = "spring.json.value.default.type=dev.maylee.common.events.promo.FlyerFetched")
    void onFlyer(ConsumerRecord<String, FlyerFetched> record) throws Exception {
        FlyerFetched flyer = record.value();
        log.info("Prospectus {} reçu (partition {}, offset {})", flyer.weekId(), record.partition(), record.offset());
        if (flyer.content() == null || flyer.content().isBlank()) {
            throw new NonRetryableException("Prospectus " + flyer.weekId() + " vide");
        }

        List<PromoItem> items = PromoNormalizer.normalize(llmClient.extractPromos(flyer.content()), flyer.weekId());
        PromosExtracted event = new PromosExtracted(flyer.weekId(), flyer.store(), items, Instant.now());

        // Publier et attendre l'accusé avant de rendre la main : Spring commite l'offset d'entrée juste après.
        RecordMetadata metadata = kafkaTemplate.send(Topics.PROMOS_ITEMS, flyer.weekId(), event)
                .get(30, TimeUnit.SECONDS)
                .getRecordMetadata();

        log.info("{} promos publiées pour {} (partition {}, offset {})",
                items.size(), flyer.weekId(), metadata.partition(), metadata.offset());
    }
}
