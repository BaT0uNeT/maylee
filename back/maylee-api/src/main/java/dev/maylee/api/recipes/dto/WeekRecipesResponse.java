package dev.maylee.api.recipes.dto;

import dev.maylee.common.events.recipe.Recipe;
import java.time.Instant;
import java.util.List;

public record WeekRecipesResponse(String weekId, List<Recipe> recipes, Instant generatedAt) {
}
