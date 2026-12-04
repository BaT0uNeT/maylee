package dev.maylee.llm;

import java.math.BigDecimal;
import java.util.List;

/**
 * Une recette telle que l'IA l'a écrite, avant assemblage par le {@code RecipeAssembler}
 * (identifiant, portions, ingrédients en promo).
 */
public record RecipeDraft(
        String title,
        int prepMinutes,
        List<IngredientDraft> ingredients,
        List<String> steps
) {

    public record IngredientDraft(String name, BigDecimal quantity, String unit) {
    }
}
