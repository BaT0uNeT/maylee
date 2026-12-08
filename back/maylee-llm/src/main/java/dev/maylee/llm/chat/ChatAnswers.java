package dev.maylee.llm.chat;

import dev.maylee.llm.PromoDraft;
import dev.maylee.llm.RecipeDraft;
import dev.maylee.llm.RecipeDraft.IngredientDraft;
import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;

/**
 * Réponses JSON du modèle, lues avec tolérance : nombres en texte, qu'il écrive "1.49", 1.49 ou "1,49 €" ;
 * champs manquants acceptés. Les workers vérifient ensuite les brouillons (normaliseur, assembleur).
 */
final class ChatAnswers {

    record Promos(List<Promo> promos) {

        List<PromoDraft> toDrafts() {
            return Objects.requireNonNullElse(promos, List.<Promo>of()).stream()
                    .map(promo -> new PromoDraft(promo.name(), promo.category(), decimal(promo.price()), promo.unit(),
                            Boolean.TRUE.equals(promo.requiresLidlPlus())))
                    .toList();
        }
    }

    record Promo(String name, String category, String price, String unit, Boolean requiresLidlPlus) {
    }

    record Recipes(List<Recipe> recipes) {

        List<RecipeDraft> toDrafts() {
            return Objects.requireNonNullElse(recipes, List.<Recipe>of()).stream()
                    .filter(recipe -> recipe.title() != null && !recipe.title().isBlank())
                    .map(recipe -> new RecipeDraft(
                            recipe.title(),
                            Objects.requireNonNullElse(decimal(recipe.prepMinutes()), BigDecimal.ZERO).intValue(),
                            Objects.requireNonNullElse(recipe.ingredients(), List.<Ingredient>of()).stream()
                                    .filter(item -> item.name() != null && !item.name().isBlank())
                                    .map(item -> new IngredientDraft(item.name(), decimal(item.quantity()), item.unit()))
                                    .toList(),
                            Objects.requireNonNullElse(recipe.steps(), List.of())))
                    .toList();
        }
    }

    record Recipe(String title, String prepMinutes, List<Ingredient> ingredients, List<String> steps) {
    }

    record Ingredient(String name, String quantity, String unit) {
    }

    private ChatAnswers() {
    }

    // Texte nettoyé ; null si illisible (le normaliseur écartera la promo)
    private static BigDecimal decimal(String raw) {
        if (raw == null) {
            return null;
        }
        try {
            return new BigDecimal(raw.replace(',', '.').replaceAll("[^0-9.]", ""));
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
