package dev.maylee.generator;

import dev.maylee.common.kafka.KafkaErrorConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Import;

@SpringBootApplication
@Import(KafkaErrorConfig.class)
public class WorkerRecipeGeneratorApplication {

    public static void main(String[] args) {
        SpringApplication.run(WorkerRecipeGeneratorApplication.class, args);
    }
}
