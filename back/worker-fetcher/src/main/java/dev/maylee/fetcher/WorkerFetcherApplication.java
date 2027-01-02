package dev.maylee.fetcher;

import dev.maylee.common.kafka.KafkaErrorConfig;
import dev.maylee.common.kafka.TopicsConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Import;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@Import({KafkaErrorConfig.class, TopicsConfig.class})
public class WorkerFetcherApplication {

    public static void main(String[] args) {
        SpringApplication.run(WorkerFetcherApplication.class, args);
    }
}
