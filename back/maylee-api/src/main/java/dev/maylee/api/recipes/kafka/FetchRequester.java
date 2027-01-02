package dev.maylee.api.recipes.kafka;

import dev.maylee.common.events.promo.FetchRequested;
import dev.maylee.common.kafka.Topics;
import dev.maylee.common.week.WeekIds;
import java.time.Instant;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.KafkaException;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/**
 * Demande au fetcher, par {@code recipes.fetch.requested}, de relancer les recettes de la semaine en cours.
 */
@Service
public class FetchRequester {

    private static final Logger log = LoggerFactory.getLogger(FetchRequester.class);

    private final KafkaTemplate<String, FetchRequested> kafkaTemplate;
    private final boolean kafkaEnabled;

    FetchRequester(KafkaTemplate<String, FetchRequested> kafkaTemplate,
                   @Value("${KAFKA_ENABLED:true}") boolean kafkaEnabled) {
        this.kafkaTemplate = kafkaTemplate;
        this.kafkaEnabled = kafkaEnabled;
    }

    public void requestCurrentWeek() throws InterruptedException {
        if (!kafkaEnabled) {
            throw unavailable(null);
        }
        String weekId = WeekIds.current();
        try {
            kafkaTemplate.send(Topics.FETCH_REQUESTED, weekId, new FetchRequested(weekId, Instant.now()))
                    .get(10, TimeUnit.SECONDS);
        } catch (KafkaException | ExecutionException | TimeoutException e) {
            throw unavailable(e);
        }
        log.info("Prospectus {} demandé", weekId);
    }

    private static ResponseStatusException unavailable(Exception cause) {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Kafka n'est pas disponible", cause);
    }
}
