package dev.maylee.fetcher;

import dev.maylee.common.events.promo.FetchRequested;
import dev.maylee.common.kafka.Topics;
import dev.maylee.common.week.WeekIds;
import java.time.Instant;
import java.util.concurrent.TimeUnit;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Demande le prospectus chaque semaine, par le même topic que l'API : mêmes nouveaux essais, même DLT.
 */
@Component
class WeeklyFetchScheduler {

    private final KafkaTemplate<String, FetchRequested> kafkaTemplate;

    WeeklyFetchScheduler(KafkaTemplate<String, FetchRequested> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    @Scheduled(cron = "${maylee.fetcher.cron}", zone = "Europe/Paris")
    void requestFetch() throws Exception {
        String weekId = WeekIds.current();
        kafkaTemplate.send(Topics.FETCH_REQUESTED, weekId, new FetchRequested(weekId, Instant.now()))
                .get(30, TimeUnit.SECONDS);
    }
}
