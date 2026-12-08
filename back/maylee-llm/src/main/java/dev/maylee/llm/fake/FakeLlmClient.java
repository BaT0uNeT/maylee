package dev.maylee.llm.fake;

import dev.maylee.common.events.promo.PromoItem;
import dev.maylee.llm.LlmClient;
import dev.maylee.llm.LlmProperties;
import dev.maylee.llm.PromoDraft;
import dev.maylee.llm.RecipeDraft;
import dev.maylee.llm.RecipeDraft.IngredientDraft;
import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.IntStream;

/**
 * IA factice : pas de réseau, pas de quota, réponses prévisibles.
 * Lit le format d'exemple {@code produit | catégorie | prix | unité | oui/non} et ignore le non-alimentaire ;
 * écrit des recettes simples autour d'une promo chacune.
 * Peut simuler une IA lente ({@code delay} par appel) et des pannes passagères ({@code failureRate}).
 */
public class FakeLlmClient implements LlmClient {

    private static final Set<String> NON_FOOD = Set.of("bricolage", "maison");

    private final LlmProperties.Fake settings;

    public FakeLlmClient(LlmProperties.Fake settings) {
        this.settings = settings;
    }

    @Override
    public List<PromoDraft> extractPromos(String flyerContent) {
        simulateCall();
        return flyerContent.lines()
                .map(line -> line.split("\\|"))
                .filter(parts -> parts.length == 5)
                .map(parts -> new PromoDraft(
                        parts[0].trim(),
                        parts[1].trim(),
                        new BigDecimal(parts[2].trim()),
                        parts[3].trim(),
                        parts[4].trim().equalsIgnoreCase("oui")))
                .filter(draft -> !NON_FOOD.contains(draft.category()))
                .toList();
    }

    @Override
    public List<RecipeDraft> suggestRecipes(List<PromoItem> promos, int servings, int recipeCount) {
        simulateCall();
        if (promos.isEmpty()) {
            return List.of();
        }
        return IntStream.range(0, recipeCount)
                .mapToObj(i -> {
                    String product = promos.get(i % promos.size()).name();
                    return new RecipeDraft(
                            product + " à la poêle",
                            20 + 5 * i,
                            List.of(
                                    new IngredientDraft(product, BigDecimal.valueOf(150L * servings), "g"),
                                    new IngredientDraft("Huile d'olive", BigDecimal.ONE, "c. à soupe"),
                                    new IngredientDraft("Oignon", BigDecimal.ONE, "pièce")),
                            List.of(
                                    "Émincer l'oignon.",
                                    "Faire revenir l'oignon dans l'huile.",
                                    "Ajouter " + product.toLowerCase() + " et cuire 10 minutes."));
                })
                .toList();
    }

    // Temps de réponse, puis panne éventuelle
    private void simulateCall() {
        try {
            Thread.sleep(settings.delay());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("IA factice : attente interrompue", e);
        }
        // Exception ordinaire : le gestionnaire d'erreurs la retentera
        if (ThreadLocalRandom.current().nextDouble() < settings.failureRate()) {
            throw new IllegalStateException("IA factice : panne simulée");
        }
    }
}
