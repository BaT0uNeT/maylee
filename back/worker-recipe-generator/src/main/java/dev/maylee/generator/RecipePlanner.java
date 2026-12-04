package dev.maylee.generator;

import dev.maylee.common.kafka.Topics;
import dev.maylee.common.events.promo.PromosExtracted;
import dev.maylee.common.events.recipe.RecipeRequest;
import java.time.Instant;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import org.apache.kafka.clients.producer.RecordMetadata;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;

/**
 * Pour chaque semaine de promos, publie une demande de recettes par utilisateur
 * dans {@code recipes.requests}, avec l'utilisateur en clé (fan-out).
 */
@Component
class RecipePlanner {

    private static final Logger log = LoggerFactory.getLogger(RecipePlanner.class);

    private final GeneratorProperties properties;
    private final KafkaTemplate<String, RecipeRequest> kafkaTemplate;

    RecipePlanner(GeneratorProperties properties, KafkaTemplate<String, RecipeRequest> kafkaTemplate) {
        this.properties = properties;
        this.kafkaTemplate = kafkaTemplate;
    }

    @KafkaListener(
            topics = Topics.PROMOS_ITEMS,
            groupId = "recipe-planner",
            properties = "spring.json.value.default.type=dev.maylee.common.events.promo.PromosExtracted")
    void onPromos(PromosExtracted promos) throws Exception {
        // Tous les envois partent d'abord, puis on attend tous les accusés : plus rapide qu'un par un.
        List<CompletableFuture<SendResult<String, RecipeRequest>>> sends = properties.users().stream()
                .map(userId -> kafkaTemplate.send(Topics.REQUESTS, userId, new RecipeRequest(
                        promos.weekId(),
                        userId,
                        properties.servings(),
                        properties.recipesPerWeek(),
                        promos.items(),
                        Instant.now())))
                .toList();

        CompletableFuture.allOf(sends.toArray(CompletableFuture[]::new)).get(30, TimeUnit.SECONDS);

        for (CompletableFuture<SendResult<String, RecipeRequest>> send : sends) {
            SendResult<String, RecipeRequest> result = send.join();
            RecordMetadata metadata = result.getRecordMetadata();
            log.info("Demande {} / {} publiée (partition {}, offset {})",
                    promos.weekId(), result.getProducerRecord().key(), metadata.partition(), metadata.offset());
        }
    }
}
