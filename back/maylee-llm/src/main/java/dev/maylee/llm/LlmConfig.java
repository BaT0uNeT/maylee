package dev.maylee.llm;

import dev.maylee.llm.chat.ChatLlmClient;
import dev.maylee.llm.fake.FakeLlmClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.json.JsonMapper;

/**
 * Choisit l'IA selon {@code maylee.llm.provider} ({@code LLM_PROVIDER}) : {@code fake}, ou un fournisseur de {@code maylee.llm.chat}.
 * Importée par chaque worker qui appelle l'IA ({@code @Import}), avec {@code maylee-llm.yml}.
 */
@Configuration
@EnableConfigurationProperties(LlmProperties.class)
public class LlmConfig {

    private static final Logger log = LoggerFactory.getLogger(LlmConfig.class);

    @Bean
    LlmClient llmClient(LlmProperties properties, RestClient.Builder restClientBuilder, JsonMapper jsonMapper) {
        String provider = properties.provider();
        if (provider.equals("fake")) {
            log.info("IA factice (pannes {}, délai {})", properties.fake().failureRate(), properties.fake().delay());
            return new FakeLlmClient(properties.fake());
        }
        LlmProperties.ChatProvider settings = properties.chat().get(provider);
        if (settings == null) {
            throw new IllegalStateException("LLM_PROVIDER inconnu : " + provider);
        }
        if (settings.apiKey().isBlank()) {
            throw new IllegalStateException("LLM_PROVIDER=" + provider + " demande "
                    + provider.toUpperCase() + "_API_KEY (dans back/.env)");
        }
        log.info("IA {} : modèle {}, timeout {}, {}", provider, settings.model(), settings.timeout(), settings.baseUrl());
        return new ChatLlmClient(provider, settings, restClientBuilder, jsonMapper);
    }
}
