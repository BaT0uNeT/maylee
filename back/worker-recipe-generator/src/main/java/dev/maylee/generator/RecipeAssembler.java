package dev.maylee.generator;

import dev.maylee.common.events.promo.PromosExtracted;
import dev.maylee.common.events.recipe.Ingredient;
import dev.maylee.common.events.recipe.Recipe;
import dev.maylee.llm.RecipeDraft;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

/**
 * Transforme les brouillons de l'IA en recettes du contrat : identifiant stable,
 * portions de base, ingrédients en promo repérés par leur nom.
 */
final class RecipeAssembler {

    private RecipeAssembler() {
    }

    static List<Recipe> assemble(List<RecipeDraft> drafts, PromosExtracted promos, int servings, int recipeCount) {
        Set<String> promoNames = promos.items().stream()
                .map(promo -> key(promo.name()))
                .collect(Collectors.toSet());

        return IntStream.range(0, Math.min(drafts.size(), recipeCount))
                .mapToObj(i -> {
                    RecipeDraft draft = drafts.get(i);
                    List<Ingredient> ingredients = draft.ingredients().stream()
                            .map(item -> new Ingredient(item.name(), item.quantity(), item.unit(),
                                    promoNames.contains(key(item.name()))))
                            .toList();
                    return new Recipe(
                            // Même semaine → mêmes identifiants : un doublon remplace au lieu d'ajouter
                            promos.weekId() + "-" + (i + 1),
                            draft.title(),
                            servings,
                            draft.prepMinutes(),
                            ingredients,
                            draft.steps(),
                            ingredients.stream().filter(Ingredient::onPromo).map(Ingredient::name).toList());
                })
                .toList();
    }

    private static String key(String name) {
        return name.trim().toLowerCase(Locale.ROOT);
    }
}
