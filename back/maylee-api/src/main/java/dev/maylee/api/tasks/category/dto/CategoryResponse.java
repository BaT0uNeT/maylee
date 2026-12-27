package dev.maylee.api.tasks.category.dto;

import java.util.UUID;

public record CategoryResponse(UUID id, String label, int color, int order, boolean isDefault) {
}
