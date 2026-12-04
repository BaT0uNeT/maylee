package dev.maylee.generator;

import dev.maylee.common.events.recipe.Recipe;
import dev.maylee.common.events.recipe.RecipeRequest;
import dev.maylee.common.events.recipe.RecipesSuggested;
import dev.maylee.common.kafka.Topics;
import dev.maylee.llm.LlmClient;
import java.time.Instant;
import java.util.List;
import java.util.concurrent.TimeUnit;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

/**
 * Pour chaque demande, fait écrire les recettes par l'IA et les publie dans {@code recipes.suggested}.
 */
@Component
class RecipeGenerator {

    private static final Logger log = LoggerFactory.getLogger(RecipeGenerator.class);

    private final LlmClient llmClient;
    private final KafkaTemplate<String, RecipesSuggested> kafkaTemplate;

    RecipeGenerator(LlmClient llmClient, KafkaTemplate<String, RecipesSuggested> kafkaTemplate) {
        this.llmClient = llmClient;
        this.kafkaTemplate = kafkaTemplate;
    }

    // concurrency : nombre de threads consumers ; chacun reçoit une part des partitions
    @KafkaListener(
            topics = Topics.REQUESTS,
            groupId = "recipe-generator",
            concurrency = "${maylee.generator.concurrency:1}",
            properties = "spring.json.value.default.type=dev.maylee.common.events.recipe.RecipeRequest")
    void onRequest(ConsumerRecord<String, RecipeRequest> record) throws Exception {
        RecipeRequest request = record.value();
        log.info("Demande {} / {} reçue (partition {}, offset {}, thread {})",
                request.weekId(), request.userId(), record.partition(), record.offset(),
                Thread.currentThread().getName());

        List<Recipe> recipes = RecipeAssembler.assemble(
                llmClient.suggestRecipes(request.promos(), request.servings(), request.recipeCount()),
                request);
        RecipesSuggested event = new RecipesSuggested(request.weekId(), request.userId(), recipes, Instant.now());

        kafkaTemplate.send(Topics.SUGGESTED, request.userId(), event).get(30, TimeUnit.SECONDS);
        log.info("{} recettes publiées pour {} / {}", recipes.size(), request.weekId(), request.userId());
    }
}
