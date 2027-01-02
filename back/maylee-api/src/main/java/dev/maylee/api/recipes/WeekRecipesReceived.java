package dev.maylee.api.recipes;

/**
 * Une semaine a ses premières recettes ; pas republié quand elles sont régénérées.
 */
public record WeekRecipesReceived(String weekId) {
}
