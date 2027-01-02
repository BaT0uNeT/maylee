package dev.maylee.api.shopping.item.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import dev.maylee.api.shopping.product.dto.ProductCategory;
import java.math.BigDecimal;
import java.util.UUID;

// Référence, quantité ou unité absente : champ absent du JSON
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ShoppingItemResponse(
        UUID id,
        String name,
        String reference,
        ProductCategory category,
        boolean categoryEditable,
        BigDecimal quantity,
        String unit,
        boolean checked) {
}
