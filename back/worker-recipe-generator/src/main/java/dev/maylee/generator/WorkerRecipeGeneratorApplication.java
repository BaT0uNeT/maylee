package dev.maylee.generator;

import dev.maylee.common.kafka.KafkaErrorConfig;
import dev.maylee.common.kafka.TopicsConfig;
import dev.maylee.llm.LlmConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Import;

@SpringBootApplication
@Import({KafkaErrorConfig.class, TopicsConfig.class, LlmConfig.class})
public class WorkerRecipeGeneratorApplication {

    public static void main(String[] args) {
        SpringApplication.run(WorkerRecipeGeneratorApplication.class, args);
    }
}
