package dev.maylee.llm.chat;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

/**
 * Format JSON de l'API « chat completions » d'OpenAI, repris par Mistral, Groq… (seulement les champs utilisés).
 */
final class ChatApi {

    // reasoning_effort : seulement pour les modèles qui « réfléchissent » ; null → champ absent du JSON
    @JsonInclude(JsonInclude.Include.NON_NULL)
    record Request(String model, List<Message> messages,
                   @JsonProperty("response_format") ResponseFormat responseFormat, double temperature,
                   @JsonProperty("reasoning_effort") String reasoningEffort) {
    }

    record Message(String role, String content) {
    }

    // json_object : le modèle répond forcément par un objet JSON valide
    record ResponseFormat(String type) {
    }

    record Response(List<Choice> choices, Usage usage) {
    }

    // finish_reason "length" : réponse coupée faute de tokens, le JSON sera incomplet
    record Choice(Message message, @JsonProperty("finish_reason") String finishReason) {
    }

    record Usage(@JsonProperty("prompt_tokens") int promptTokens,
                 @JsonProperty("completion_tokens") int completionTokens) {
    }

    private ChatApi() {
    }
}
