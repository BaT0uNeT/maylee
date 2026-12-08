package dev.maylee.pricehistory;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.kafka.annotation.EnableKafkaStreams;

@SpringBootApplication
@EnableKafkaStreams
public class WorkerPriceHistoryApplication {

    public static void main(String[] args) {
        SpringApplication.run(WorkerPriceHistoryApplication.class, args);
    }
}
