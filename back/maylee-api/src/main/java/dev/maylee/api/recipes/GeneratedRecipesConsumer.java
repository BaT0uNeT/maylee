package dev.maylee.api.recipes;

import dev.maylee.common.events.recipe.RecipesGenerated;
import dev.maylee.common.kafka.Topics;
import java.util.stream.IntStream;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Range dans Postgres les recettes publiées dans {@code recipes.generated}.
 * Idempotent : un doublon ou une version plus ancienne ne change rien.
 */
@Component
class GeneratedRecipesConsumer {

    private static final Logger log = LoggerFactory.getLogger(GeneratedRecipesConsumer.class);

    private final RecipeRepository repository;

    GeneratedRecipesConsumer(RecipeRepository repository) {
        this.repository = repository;
    }

    // La transaction base se termine au retour de la méthode, avant le commit de l'offset par Spring Kafka
    @KafkaListener(
            topics = Topics.GENERATED,
            groupId = "maylee-api",
            properties = "spring.json.value.default.type=dev.maylee.common.events.recipe.RecipesGenerated")
    @Transactional
    void onRecipesGenerated(ConsumerRecord<String, RecipesGenerated> record) {
        RecipesGenerated event = record.value();
        String origin = "partition %d, offset %d".formatted(record.partition(), record.offset());

        if (repository.existsByWeekIdAndGeneratedAtGreaterThanEqual(event.weekId(), event.generatedAt())) {
            log.info("Recettes {} générées à {} ({}) : ignorées, version déjà plus récente en base",
                    event.weekId(), event.generatedAt(), origin);
            return;
        }

        // Les recettes de la semaine sont remplacées en bloc : une nouvelle liste peut en avoir moins
        repository.deleteByWeekId(event.weekId());
        repository.saveAll(IntStream.range(0, event.recipes().size())
                .mapToObj(i -> new RecipeEntity(event.weekId(), i, event.recipes().get(i), event.generatedAt()))
                .toList());
        log.info("{} recettes {} générées à {} ({}) : enregistrées",
                event.recipes().size(), event.weekId(), event.generatedAt(), origin);
    }
}
