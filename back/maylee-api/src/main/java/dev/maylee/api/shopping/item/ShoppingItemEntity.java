package dev.maylee.api.shopping.item;

import dev.maylee.api.shopping.item.dto.ShoppingItemRequest;
import dev.maylee.api.shopping.item.dto.ShoppingItemResponse;
import dev.maylee.api.shopping.product.ProductEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "shopping_item")
class ShoppingItemEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private UUID userId;

    @ManyToOne(fetch = FetchType.LAZY)
    private ProductEntity product;

    private BigDecimal quantity;

    private String unit;

    private boolean checked;

    private Instant createdAt;

    protected ShoppingItemEntity() {
    }

    ShoppingItemEntity(UUID userId, ProductEntity product, ShoppingItemRequest request) {
        this.userId = userId;
        this.product = product;
        this.quantity = request.quantity();
        this.unit = request.unit();
        this.createdAt = Instant.now();
    }

    ShoppingItemResponse toResponse() {
        return new ShoppingItemResponse(id, product.getName(), quantity, unit, checked);
    }

    void setChecked(boolean checked) {
        this.checked = checked;
    }
}
