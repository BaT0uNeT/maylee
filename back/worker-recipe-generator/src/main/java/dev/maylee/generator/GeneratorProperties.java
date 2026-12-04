package dev.maylee.generator;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Réglages du generator, lus dans {@code maylee.generator.*} (application.yml).
 * En attendant les vrais profils (étape 9), tous les utilisateurs ont les mêmes réglages.
 *
 * @param users          utilisateurs qui reçoivent des recettes
 * @param servings       portions par recette
 * @param recipesPerWeek recettes par semaine et par utilisateur
 */
@ConfigurationProperties("maylee.generator")
record GeneratorProperties(
        List<String> users,
        int servings,
        int recipesPerWeek
) {
}
