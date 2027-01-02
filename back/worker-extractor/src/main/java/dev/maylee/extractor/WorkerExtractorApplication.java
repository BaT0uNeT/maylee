package dev.maylee.extractor;

import dev.maylee.common.kafka.KafkaErrorConfig;
import dev.maylee.common.kafka.TopicsConfig;
import dev.maylee.llm.LlmConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Import;

@SpringBootApplication
@Import({KafkaErrorConfig.class, TopicsConfig.class, LlmConfig.class})
public class WorkerExtractorApplication {

    public static void main(String[] args) {
        SpringApplication.run(WorkerExtractorApplication.class, args);
    }
}
