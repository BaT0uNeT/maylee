package dev.maylee.generator;

import dev.maylee.common.kafka.Topics;
import dev.maylee.llm.FakeLlmClient;
import dev.maylee.llm.LlmClient;
import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/**
 * Beans du generator : ses réglages, l'IA, et les topics qu'il écrit
 * (demandes par le planner, recettes par le generator).
 */
@Configuration
@EnableConfigurationProperties(GeneratorProperties.class)
class GeneratorConfig {

    @Bean
    NewTopic requestsTopic(@Value("${maylee.kafka.topic-partitions}") int partitions,
                           @Value("${maylee.kafka.topic-replicas}") int replicas) {
        return TopicBuilder.name(Topics.REQUESTS)
                .partitions(partitions)
                .replicas(replicas)
                .build();
    }

    @Bean
    NewTopic suggestedTopic(@Value("${maylee.kafka.topic-partitions}") int partitions,
                            @Value("${maylee.kafka.topic-replicas}") int replicas) {
        return TopicBuilder.name(Topics.SUGGESTED)
                .partitions(partitions)
                .replicas(replicas)
                .build();
    }

    @Bean
    LlmClient llmClient(@Value("${FAKE_LLM_FAILURE_RATE:0}") double failureRate) {
        return new FakeLlmClient(failureRate);
    }
}
