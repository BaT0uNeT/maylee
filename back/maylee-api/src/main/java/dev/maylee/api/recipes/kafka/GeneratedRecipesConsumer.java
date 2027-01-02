package dev.maylee.api.recipes.kafka;

import dev.maylee.api.recipes.RecipeService;
import dev.maylee.common.events.recipe.RecipesGenerated;
import dev.maylee.common.kafka.Topics;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * Reçoit les recettes publiées dans {@code recipes.generated} et les fait enregistrer.
 */
@Component
class GeneratedRecipesConsumer {

    private static final Logger log = LoggerFactory.getLogger(GeneratedRecipesConsumer.class);

    private final RecipeService service;

    GeneratedRecipesConsumer(RecipeService service) {
        this.service = service;
    }

    // La transaction base se termine dans le service, avant le commit de l'offset par Spring Kafka
    @KafkaListener(
            topics = Topics.GENERATED,
            groupId = "maylee-api",
            properties = "spring.json.value.default.type=dev.maylee.common.events.recipe.RecipesGenerated")
    void onRecipesGenerated(ConsumerRecord<String, RecipesGenerated> record) {
        RecipesGenerated event = record.value();
        boolean saved = service.replaceWeek(event);
        log.info("{} recettes {} générées à {} (partition {}, offset {}) : {}",
                event.recipes().size(), event.weekId(), event.generatedAt(), record.partition(), record.offset(),
                saved ? "enregistrées" : "ignorées, version déjà plus récente en base");
    }
}
