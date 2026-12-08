package dev.maylee.generator;

import dev.maylee.common.kafka.Topics;
import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/**
 * Beans du generator : ses réglages et le topic qu'il écrit.
 */
@Configuration
@EnableConfigurationProperties(GeneratorProperties.class)
class GeneratorConfig {

    @Bean
    NewTopic generatedTopic(@Value("${maylee.kafka.topic-partitions}") int partitions,
                         @Value("${maylee.kafka.topic-replicas}") int replicas) {
        return TopicBuilder.name(Topics.GENERATED)
                .partitions(partitions)
                .replicas(replicas)
                .build();
    }
}
