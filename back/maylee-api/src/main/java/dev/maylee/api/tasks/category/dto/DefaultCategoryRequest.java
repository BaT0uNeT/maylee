package dev.maylee.api.tasks.category.dto;

import java.util.UUID;

// Sans id : plus aucune catégorie par défaut
public record DefaultCategoryRequest(UUID id) {
}
