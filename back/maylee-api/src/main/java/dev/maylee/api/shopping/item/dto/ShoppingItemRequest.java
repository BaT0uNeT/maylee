package dev.maylee.api.shopping.item.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record ShoppingItemRequest(@NotBlank String name, @Positive BigDecimal quantity, String unit) {
}
