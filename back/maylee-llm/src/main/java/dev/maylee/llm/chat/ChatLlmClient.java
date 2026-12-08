package dev.maylee.llm.chat;

import dev.maylee.common.events.promo.PromoItem;
import dev.maylee.common.kafka.NonRetryableException;
import dev.maylee.llm.LlmClient;
import dev.maylee.llm.LlmProperties;
import dev.maylee.llm.PromoDraft;
import dev.maylee.llm.RecipeDraft;
import dev.maylee.llm.chat.ChatApi.Message;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.json.JsonMapper;

/**
 * Vraie IA, chez tout fournisseur qui parle l'API « chat completions » (Mistral, Groq…), avec une réponse JSON imposée.
 * N'envoie que le texte public du prospectus et des réglages anonymes (portions, nombre de recettes).
 */
public class ChatLlmClient implements LlmClient {

    private static final Logger log = LoggerFactory.getLogger(ChatLlmClient.class);

    private final String name;
    private final RestClient restClient;
    private final JsonMapper jsonMapper;
    private final String model;
    private final String reasoningEffort;

    public ChatLlmClient(String name, LlmProperties.ChatProvider settings, RestClient.Builder builder,
                         JsonMapper jsonMapper) {
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build());
        requestFactory.setReadTimeout(settings.timeout());

        this.name = name;
        this.restClient = builder
                .baseUrl(settings.baseUrl())
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + settings.apiKey())
                .requestFactory(requestFactory)
                // 4xx sauf 408 et 429 : la demande elle-même est fausse (clé, modèle, quota…), la retenter ne sert à rien.
                // 408, 429, 5xx et coupures restent des exceptions ordinaires : retentées par le gestionnaire d'erreurs.
                .defaultStatusHandler(
                        status -> status.is4xxClientError() && status.value() != 408 && status.value() != 429,
                        (request, response) -> {
                            String error = name + " a refusé la demande : HTTP " + response.getStatusCode().value() + " "
                                    + new String(response.getBody().readAllBytes(), StandardCharsets.UTF_8);
                            // Sauf JSON généré invalide (Groq) : le modèle ne répond pas deux fois pareil, on retente
                            if (error.contains("json_validate_failed")) {
                                throw new IllegalStateException(error);
                            }
                            throw new NonRetryableException(error);
                        })
                .build();
        this.jsonMapper = jsonMapper;
        this.model = settings.model();
        this.reasoningEffort = settings.reasoningEffort();
    }

    @Override
    public List<PromoDraft> extractPromos(String flyerContent) {
        List<PromoDraft> drafts = jsonMapper.readValue(chat(ChatPrompts.EXTRACT_PROMOS, flyerContent),
                ChatAnswers.Promos.class).toDrafts();
        log.info("{} a extrait {} promos", name, drafts.size());
        return drafts;
    }

    @Override
    public List<RecipeDraft> suggestRecipes(List<PromoItem> promos, int servings, int recipeCount) {
        String promoList = promos.stream()
                .map(promo -> "- %s (%s) : %s € / %s".formatted(promo.name(), promo.category(), promo.price(), promo.unit()))
                .collect(Collectors.joining("\n"));
        String answer = chat(ChatPrompts.SUGGEST_RECIPES.formatted(recipeCount, servings),
                "Produits en promotion :\n" + promoList);
        List<RecipeDraft> drafts = jsonMapper.readValue(answer, ChatAnswers.Recipes.class).toDrafts();
        log.info("{} a écrit {} recettes", name, drafts.size());
        return drafts;
    }

    // Une réponse JSON illisible lève une exception ordinaire : retentée, le modèle ne répond pas deux fois pareil
    private String chat(String systemPrompt, String userContent) {
        ChatApi.Request request = new ChatApi.Request(model,
                List.of(new Message("system", systemPrompt), new Message("user", userContent)),
                new ChatApi.ResponseFormat("json_object"), 0.2, reasoningEffort);
        log.info("Appel {} ({} caractères envoyés)...", name, userContent.length());
        long start = System.nanoTime();
        ChatApi.Response response = restClient.post().uri("/chat/completions").body(request).retrieve()
                .body(ChatApi.Response.class);
        ChatApi.Choice choice = response.choices().getFirst();
        log.info("Réponse {} en {} s : {} tokens envoyés, {} reçus, fin « {} »", name,
                Duration.ofNanos(System.nanoTime() - start).toSeconds(),
                response.usage().promptTokens(), response.usage().completionTokens(), choice.finishReason());
        log.debug("Réponse brute de {} : {}", name, choice.message().content());
        return choice.message().content();
    }
}
