package dev.maylee.llm;

import java.time.Duration;
import java.util.Map;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Réglages {@code maylee.llm.*} de {@code maylee-llm.yml}.
 * {@code chat} : un fournisseur « chat completions » par clé ({@code mistral}, {@code groq}…).
 */
@ConfigurationProperties("maylee.llm")
public record LlmProperties(String provider, Fake fake, Map<String, ChatProvider> chat) {

    public record Fake(double failureRate, Duration delay) {
    }

    public record ChatProvider(String baseUrl, String apiKey, String model, Duration timeout, String reasoningEffort) {
    }
}
