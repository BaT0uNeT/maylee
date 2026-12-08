package dev.maylee.llm.chat;

/**
 * Consignes données au modèle. Le mode JSON des API exige que le prompt demande du JSON.
 */
final class ChatPrompts {

    static final String EXTRACT_PROMOS = """
            Tu lis le texte d'un prospectus de supermarché Lidl et tu en extrais les promotions alimentaires.
            Ignore les produits non alimentaires (bricolage, maison, textile…).
            Réponds uniquement avec ce JSON :
            {"promos": [{"name": "Courgettes", "category": "fruits et légumes", "price": "1.49", "unit": "kg", "requiresLidlPlus": false}]}
            category : viande, poisson, fruits et légumes, épicerie, crèmerie ou autre.
            price : prix promotionnel en euros, sans symbole. requiresLidlPlus : true si l'offre exige l'appli Lidl Plus.
            """;

    // Arguments : nombre de recettes, nombre de personnes
    static final String SUGGEST_RECIPES = """
            Tu es un assistant culinaire. Écris %d recettes simples et variées pour %d personnes.
            Chaque recette utilise au moins un des produits en promotion donnés ; reprends alors son nom exact.
            Réponds uniquement avec ce JSON :
            {"recipes": [{"title": "Poulet aux courgettes", "prepMinutes": "30",
              "ingredients": [{"name": "Courgettes", "quantity": "500", "unit": "g"}],
              "steps": ["Couper les courgettes."]}]}
            """;

    private ChatPrompts() {
    }
}
