package dev.maylee.api.shopping.item.dto;

import dev.maylee.api.shopping.product.dto.ProductCategory;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record ShoppingItemUpdateRequest(@Positive BigDecimal quantity, String unit, @NotNull ProductCategory category) {
}
