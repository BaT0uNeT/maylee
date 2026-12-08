package dev.maylee.common.kafka;

import java.util.LinkedHashMap;
import java.util.Map;
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.serialization.ByteArraySerializer;
import org.apache.kafka.common.serialization.StringSerializer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.NestedExceptionUtils;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;
import org.springframework.kafka.core.KafkaAdmin;
import org.springframework.kafka.core.KafkaOperations;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.core.ProducerFactory;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.kafka.listener.RetryListener;
import org.springframework.kafka.support.ExponentialBackOffWithMaxRetries;

/**
 * Ce que fait Spring quand un {@code @KafkaListener} lève une exception.
 *
 * <pre>
 * exception dans le listener
 *   ├─ NonRetryableException ou JSON illisible → DLT tout de suite
 *   └─ sinon : nouvel essai après 1 s, 2 s, 4 s, 8 s
 *        ├─ un essai réussit → fin normale
 *        └─ 5 échecs en tout → DLT
 * puis l'offset est commité : la partition passe au message suivant.
 * </pre>
 *
 * Dans maylee-common, donc invisible pour le scan des applis : chacune l'ajoute avec
 * {@code @Import(KafkaErrorConfig.class)}.
 */
@Configuration
public class KafkaErrorConfig {

    private static final Logger log = LoggerFactory.getLogger(KafkaErrorConfig.class);

    /**
     * Le gestionnaire d'erreurs. Déclarer ce bean suffit : Spring Boot le branche sur tous les
     * {@code @KafkaListener} de l'appli (comme un {@code @ControllerAdvice}, mais pour Kafka).
     *
     * @param jsonTemplate    le KafkaTemplate habituel de Spring Boot (valeurs en JSON)
     * @param producerFactory sa fabrique, avec la config de maylee-kafka.yml (acks=all, idempotence…)
     */
    @Bean
    DefaultErrorHandler kafkaErrorHandler(KafkaTemplate<?, ?> jsonTemplate, ProducerFactory<?, ?> producerFactory) {

        // 1. Deux façons de republier un message en DLT.
        // Un message illisible (ex. « { pas du json ») n'a jamais pu devenir un record : il ne reste que ses octets.
        // Le template JSON les écrirait en base64 ; ce template-ci les republie tels quels.
        // Même config réseau, seuls les sérialiseurs changent.
        // Pas un @Bean : sinon Spring Boot ne créerait plus son KafkaTemplate, dont les workers ont besoin.
        KafkaTemplate<String, byte[]> bytesTemplate = new KafkaTemplate<>(new DefaultKafkaProducerFactory<>(
                producerFactory.getConfigurationProperties(), new StringSerializer(), new ByteArraySerializer()));

        // Type de la valeur → template à utiliser, testé dans l'ordre (d'où le LinkedHashMap) :
        // byte[] (message illisible) → octets ; tout le reste (Object) → JSON.
        Map<Class<?>, KafkaOperations<?, ?>> templates = new LinkedHashMap<>();
        templates.put(byte[].class, bytesTemplate);
        templates.put(Object.class, jsonTemplate);

        // 2. Le « recoverer » : appelé quand on abandonne un message. Au lieu de le jeter, il le publie en DLT,
        // avec des en-têtes kafka_dlt-* (exception, message, stacktrace, topic/partition/offset d'origine).
        // La lambda choisit la destination : recipes.requests, partition 2 → recipes.requests.DLT, partition 2.
        // Garder la partition garde l'ordre par clé, et dit d'où vient le message.
        DeadLetterPublishingRecoverer recoverer = new DeadLetterPublishingRecoverer(templates,
                (record, exception) -> new TopicPartition(Topics.dlt(record.topic()), record.partition()));

        // 3. Le backoff : combien de nouveaux essais, et quelle attente entre eux.
        // 4 retries après le 1er échec (5 essais en tout), attentes 1 s, 2 s, 4 s, 8 s : environ 15 s avant la DLT.
        // L'attente double à chaque fois pour laisser une panne passagère (IA saturée…) se résorber
        // sans la bombarder de requêtes.
        ExponentialBackOffWithMaxRetries backOff = new ExponentialBackOffWithMaxRetries(4);
        backOff.setInitialInterval(1_000);   // 1re attente : 1 s
        backOff.setMultiplier(2);            // chaque attente double
        backOff.setMaxInterval(10_000);      // jamais plus de 10 s par attente

        // 4. On assemble : essayer selon le backoff, puis confier au recoverer.
        DefaultErrorHandler errorHandler = new DefaultErrorHandler(recoverer, backOff);

        // Une donnée invalide échouera toujours : pas de retry, DLT directement.
        // Spring regarde aussi les causes (le listener l'emballe dans une ListenerExecutionFailedException).
        // Les erreurs de désérialisation sont déjà non retentées par défaut.
        errorHandler.addNotRetryableExceptions(NonRetryableException.class);

        // 5. Nos propres logs (dev.maylee, toujours visibles) : chaque essai raté, puis le sort du message.
        errorHandler.setRetryListeners(new RetryListener() {

            @Override
            public void failedDelivery(ConsumerRecord<?, ?> record, Exception exception, int deliveryAttempt) {
                log.warn("Essai {} raté pour {} : {}", deliveryAttempt, origin(record), cause(exception));
            }

            @Override
            public void recovered(ConsumerRecord<?, ?> record, Exception exception) {
                log.error("{} envoyé en DLT : {}", origin(record), cause(exception));
            }

            @Override
            public void recoveryFailed(ConsumerRecord<?, ?> record, Exception original, Exception failure) {
                log.error("{} : échec de l'envoi en DLT ({}), il sera relu", origin(record), cause(failure));
            }
        });
        return errorHandler;
    }

    /**
     * Les topics DLT, un par topic lu : recipes.promos.raw.DLT, recipes.promos.items.DLT,
     * recipes.requests.DLT, recipes.suggested.DLT. La création automatique est désactivée :
     * sans eux, la publication en DLT échouerait.
     * Autant de partitions que l'origine, pour pouvoir garder la partition du message.
     * Au démarrage, KafkaAdmin crée ceux qui manquent.
     */
    @Bean
    KafkaAdmin.NewTopics deadLetterTopics(@Value("${maylee.kafka.topic-partitions}") int partitions,
                                          @Value("${maylee.kafka.topic-replicas}") int replicas) {
        return new KafkaAdmin.NewTopics(Topics.CONSUMED.stream()
                .map(topic -> TopicBuilder.name(Topics.dlt(topic)).partitions(partitions).replicas(replicas).build())
                .toArray(NewTopic[]::new));
    }

    // ex. recipes.requests-2@17, clé liam
    private static String origin(ConsumerRecord<?, ?> record) {
        return "%s-%d@%d, clé %s".formatted(record.topic(), record.partition(), record.offset(), record.key());
    }

    // L'exception d'origine (ex. HTTP 402 de l'IA), pas l'enveloppe ListenerExecutionFailedException de Spring
    private static String cause(Exception exception) {
        Throwable cause = NestedExceptionUtils.getMostSpecificCause(exception);
        return cause.getClass().getSimpleName() + " : " + cause.getMessage();
    }
}
