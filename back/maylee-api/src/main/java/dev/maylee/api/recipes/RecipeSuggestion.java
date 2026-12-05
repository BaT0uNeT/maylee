package dev.maylee.api.recipes;

import dev.maylee.common.events.recipe.Recipe;
import dev.maylee.common.events.recipe.RecipesSuggested;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.Instant;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Les recettes d'un utilisateur pour une semaine, telles que reçues dans {@code recipes.suggested}.
 */
@Entity
class RecipeSuggestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userId;

    private String weekId;

    // Colonne jsonb : Hibernate (de)sérialise la liste avec Jackson
    @JdbcTypeCode(SqlTypes.JSON)
    private List<Recipe> recipes;

    private Instant generatedAt;

    private Instant updatedAt;

    protected RecipeSuggestion() {
    }

    // Le front reçoit le même format que l'événement Kafka
    RecipesSuggested toRecipesSuggested() {
        return new RecipesSuggested(weekId, userId, recipes, generatedAt);
    }
}
