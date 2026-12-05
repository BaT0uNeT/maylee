package dev.maylee.extractor;

import dev.maylee.common.kafka.Topics;
import dev.maylee.llm.FakeLlmClient;
import dev.maylee.llm.LlmClient;
import java.time.Duration;
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.config.TopicConfig;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/**
 * Beans de l'extractor : le topic qu'il écrit et l'IA qu'il utilise.
 */
@Configuration
class ExtractorConfig {

    /** Gardé un an (au lieu de 7 jours) : sert d'historique des prix (étape 10). */
    @Bean
    NewTopic promosItemsTopic(@Value("${maylee.kafka.topic-partitions}") int partitions,
                              @Value("${maylee.kafka.topic-replicas}") int replicas) {
        return TopicBuilder.name(Topics.PROMOS_ITEMS)
                .partitions(partitions)
                .replicas(replicas)
                .config(TopicConfig.RETENTION_MS_CONFIG, String.valueOf(Duration.ofDays(365).toMillis()))
                .build();
    }

    @Bean
    LlmClient llmClient(@Value("${FAKE_LLM_FAILURE_RATE:0}") double failureRate) {
        return new FakeLlmClient(failureRate);
    }
}
