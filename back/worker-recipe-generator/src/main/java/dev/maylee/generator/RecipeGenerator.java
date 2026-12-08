package dev.maylee.generator;

import dev.maylee.common.events.promo.PromosExtracted;
import dev.maylee.common.events.recipe.Recipe;
import dev.maylee.common.events.recipe.RecipesGenerated;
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
 * Pour chaque semaine de promos, fait écrire par l'IA une liste de recettes commune à tous
 * et la publie dans {@code recipes.generated}.
 */
@Component
class RecipeGenerator {

    private static final Logger log = LoggerFactory.getLogger(RecipeGenerator.class);

    private final LlmClient llmClient;
    private final GeneratorProperties properties;
    private final KafkaTemplate<String, RecipesGenerated> kafkaTemplate;

    RecipeGenerator(LlmClient llmClient, GeneratorProperties properties,
                    KafkaTemplate<String, RecipesGenerated> kafkaTemplate) {
        this.llmClient = llmClient;
        this.properties = properties;
        this.kafkaTemplate = kafkaTemplate;
    }

    @KafkaListener(
            topics = Topics.PROMOS_ITEMS,
            groupId = "recipe-generator",
            properties = "spring.json.value.default.type=dev.maylee.common.events.promo.PromosExtracted")
    void onPromos(ConsumerRecord<String, PromosExtracted> record) throws Exception {
        PromosExtracted promos = record.value();
        log.info("Promos {} reçues (partition {}, offset {})", promos.weekId(), record.partition(), record.offset());

        List<Recipe> recipes = RecipeAssembler.assemble(
                llmClient.suggestRecipes(promos.items(), properties.servings(), properties.recipeCount()),
                promos, properties.servings(), properties.recipeCount());
        RecipesGenerated event = new RecipesGenerated(promos.weekId(), recipes, Instant.now());

        kafkaTemplate.send(Topics.GENERATED, promos.weekId(), event).get(30, TimeUnit.SECONDS);
        log.info("{} recettes publiées pour {}", recipes.size(), promos.weekId());
    }
}
