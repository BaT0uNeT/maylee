package dev.maylee.common.kafka;

import java.time.Duration;
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.config.TopicConfig;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaAdmin;

/**
 * Tous les topics. Au démarrage de chaque programme, {@code KafkaAdmin} crée ceux qui manquent
 * (et ne touche pas à ceux qui existent) : l'ordre de démarrage ne compte pas.
 */
@Configuration
public class TopicsConfig {

    private final int partitions;
    private final int replicas;

    TopicsConfig(@Value("${maylee.kafka.topic-partitions}") int partitions,
                 @Value("${maylee.kafka.topic-replicas}") int replicas) {
        this.partitions = partitions;
        this.replicas = replicas;
    }

    @Bean
    KafkaAdmin.NewTopics topics() {
        return new KafkaAdmin.NewTopics(
                topic(Topics.FETCH_REQUESTED).build(),
                topic(Topics.PROMOS_RAW).build(),
                // Gardé un an (au lieu de 7 jours) : sert d'historique des prix
                topic(Topics.PROMOS_ITEMS)
                        .config(TopicConfig.RETENTION_MS_CONFIG, String.valueOf(Duration.ofDays(365).toMillis()))
                        .build(),
                topic(Topics.GENERATED).build(),
                topic(Topics.PRICES_HISTORY)
                        .config(TopicConfig.CLEANUP_POLICY_CONFIG, TopicConfig.CLEANUP_POLICY_COMPACT)
                        .build());
    }

    // Une DLT par topic lu, avec autant de partitions que lui : un message en échec garde la sienne
    @Bean
    KafkaAdmin.NewTopics deadLetterTopics() {
        return new KafkaAdmin.NewTopics(Topics.CONSUMED.stream()
                .map(name -> topic(Topics.dlt(name)).build())
                .toArray(NewTopic[]::new));
    }

    private TopicBuilder topic(String name) {
        return TopicBuilder.name(name).partitions(partitions).replicas(replicas);
    }
}
