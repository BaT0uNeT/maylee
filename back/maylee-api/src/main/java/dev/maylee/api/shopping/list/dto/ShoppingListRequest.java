package dev.maylee.api.shopping.list.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ShoppingListRequest(@NotBlank @Size(max = 30) String name) {
}
