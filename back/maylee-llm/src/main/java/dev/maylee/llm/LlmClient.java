package dev.maylee.llm;

import dev.maylee.common.events.promo.PromoItem;
import java.util.List;

/**
 * Ce qu'on demande à l'IA. Version factice pour apprendre, vraie IA à l'étape 8.
 */
public interface LlmClient {

    /** Lit le texte d'un prospectus et renvoie ses promos alimentaires. */
    List<PromoDraft> extractPromos(String flyerContent);

    /** Écrit des recettes qui utilisent les promos de la semaine. */
    List<RecipeDraft> suggestRecipes(List<PromoItem> promos, int servings, int recipeCount);
}
