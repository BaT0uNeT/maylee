package dev.maylee.api.recipes;

import dev.maylee.common.events.recipe.RecipesSuggested;
import dev.maylee.common.kafka.Topics;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

/**
 * Range dans Postgres les recettes publiées dans {@code recipes.suggested}.
 * Idempotent : un doublon ou une version plus ancienne ne change rien.
 */
@Component
class RecipeSuggestionsConsumer {

    private static final Logger log = LoggerFactory.getLogger(RecipeSuggestionsConsumer.class);

    private final RecipeSuggestionRepository repository;
    private final JsonMapper jsonMapper;

    RecipeSuggestionsConsumer(RecipeSuggestionRepository repository, JsonMapper jsonMapper) {
        this.repository = repository;
        this.jsonMapper = jsonMapper;
    }

    // La transaction base se termine au retour de la méthode, avant le commit de l'offset par Spring Kafka
    @KafkaListener(
            topics = Topics.SUGGESTED,
            groupId = "maylee-api",
            properties = "spring.json.value.default.type=dev.maylee.common.events.recipe.RecipesSuggested")
    @Transactional
    void onRecipesSuggested(ConsumerRecord<String, RecipesSuggested> record) {
        RecipesSuggested event = record.value();
        int rows = repository.upsert(event.userId(), event.weekId(),
                jsonMapper.writeValueAsString(event.recipes()), event.generatedAt());

        log.info("Recettes {} / {} générées à {} (partition {}, offset {}) : {}",
                event.weekId(), event.userId(), event.generatedAt(), record.partition(), record.offset(),
                rows == 1 ? "enregistrées" : "ignorées, version déjà plus récente en base");
    }
}
