package dev.maylee.api;

import dev.maylee.common.kafka.KafkaErrorConfig;
import dev.maylee.common.kafka.TopicsConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Import;

@SpringBootApplication
@Import({KafkaErrorConfig.class, TopicsConfig.class})
public class MayleeApiApplication {

	public static void main(String[] args) {
		SpringApplication.run(MayleeApiApplication.class, args);
	}

}
