package dev.maylee.fetcher;

import dev.maylee.common.kafka.Topics;
import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

/**
 * Topics écrits par le fetcher. Au démarrage, le {@code KafkaAdmin} de Spring
 * crée ceux qui manquent (et ne touche pas à ceux qui existent).
 */
@Configuration
class TopicConfig {

    @Bean
    NewTopic promosRawTopic(@Value("${maylee.kafka.topic-partitions}") int partitions,
                            @Value("${maylee.kafka.topic-replicas}") int replicas) {
        return TopicBuilder.name(Topics.PROMOS_RAW)
                .partitions(partitions)
                .replicas(replicas)
                .build();
    }
}
