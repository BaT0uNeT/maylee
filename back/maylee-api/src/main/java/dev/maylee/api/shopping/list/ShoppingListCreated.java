package dev.maylee.api.shopping.list;

/**
 * Une liste vient d'être créée et doit recevoir les articles par défaut du compte.
 */
public record ShoppingListCreated(ShoppingListEntity list, ShoppingListEntity defaults) {
}
