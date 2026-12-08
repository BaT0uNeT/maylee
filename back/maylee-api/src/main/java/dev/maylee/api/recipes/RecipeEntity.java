package dev.maylee.api.recipes;

import dev.maylee.common.events.recipe.Ingredient;
import dev.maylee.common.events.recipe.Recipe;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Une recette reçue dans {@code recipes.generated}. Les listes sont en jsonb.
 */
@Entity
@Table(name = "recipe")
class RecipeEntity {

    @Id
    private String id;

    private String weekId;

    // Ordre de la recette dans la liste générée
    private int position;

    private String title;

    private int servings;

    private int prepMinutes;

    @JdbcTypeCode(SqlTypes.JSON)
    private List<Ingredient> ingredients;

    @JdbcTypeCode(SqlTypes.JSON)
    private List<String> steps;

    @JdbcTypeCode(SqlTypes.JSON)
    private List<String> promos;

    private Instant generatedAt;

    private Instant updatedAt;

    protected RecipeEntity() {
    }

    RecipeEntity(String weekId, int position, Recipe recipe, Instant generatedAt) {
        this.id = recipe.id();
        this.weekId = weekId;
        this.position = position;
        this.title = recipe.title();
        this.servings = recipe.servings();
        this.prepMinutes = recipe.prepMinutes();
        this.ingredients = recipe.ingredients();
        this.steps = recipe.steps();
        this.promos = recipe.promos();
        this.generatedAt = generatedAt;
        this.updatedAt = Instant.now();
    }

    Recipe toRecipe() {
        return new Recipe(id, title, servings, prepMinutes, ingredients, steps, promos);
    }

    String getWeekId() {
        return weekId;
    }

    Instant getGeneratedAt() {
        return generatedAt;
    }
}
