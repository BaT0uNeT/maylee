package dev.maylee.generator;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Réglages du generator, lus dans {@code maylee.generator.*} (application.yml).
 *
 * @param servings    portions de base ; l'API met les quantités à l'échelle de chacun
 * @param recipeCount recettes par semaine, communes à tous
 */
@ConfigurationProperties("maylee.generator")
record GeneratorProperties(
        int servings,
        int recipeCount
) {
}
