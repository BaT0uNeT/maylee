package dev.maylee.api.tasks.category.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// color : numéro dans la palette du front
public record CategoryRequest(@NotBlank @Size(max = 20) String label, @Min(1) @Max(8) int color) {
}
