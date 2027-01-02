package dev.maylee.pricehistory;

import dev.maylee.common.kafka.TopicsConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Import;
import org.springframework.kafka.annotation.EnableKafkaStreams;

@SpringBootApplication
@EnableKafkaStreams
@Import(TopicsConfig.class)
public class WorkerPriceHistoryApplication {

    public static void main(String[] args) {
        SpringApplication.run(WorkerPriceHistoryApplication.class, args);
    }
}
