package dev.maylee.llm;

import dev.maylee.common.events.promo.PromoItem;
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
 * Peut simuler des pannes passagères : {@code failureRate} entre 0 (jamais) et 1 (toujours).
 */
public class FakeLlmClient implements LlmClient {

    private static final Set<String> NON_FOOD = Set.of("bricolage", "maison");

    private final double failureRate;

    public FakeLlmClient(double failureRate) {
        this.failureRate = failureRate;
    }

    @Override
    public List<PromoDraft> extractPromos(String flyerContent) {
        failSometimes();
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
        failSometimes();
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

    // Exception ordinaire : le gestionnaire d'erreurs la retentera
    private void failSometimes() {
        if (ThreadLocalRandom.current().nextDouble() < failureRate) {
            throw new IllegalStateException("IA factice : panne simulée");
        }
    }
}
