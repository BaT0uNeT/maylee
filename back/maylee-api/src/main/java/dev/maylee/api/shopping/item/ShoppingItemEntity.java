package dev.maylee.api.shopping.item;

import dev.maylee.api.shopping.item.dto.ShoppingItemRequest;
import dev.maylee.api.shopping.item.dto.ShoppingItemResponse;
import dev.maylee.api.shopping.list.ShoppingListEntity;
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
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "shopping_item")
class ShoppingItemEntity {

    // Unités qui s'additionnent, avec leur valeur en grammes ou en millilitres
    private static final List<Map<String, BigDecimal>> COMPATIBLE_UNITS = List.of(
            Map.of("g", BigDecimal.ONE, "kg", BigDecimal.valueOf(1000)),
            Map.of("ml", BigDecimal.ONE, "cl", BigDecimal.TEN, "l", BigDecimal.valueOf(1000)));

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    private ShoppingListEntity shoppingList;

    @ManyToOne(fetch = FetchType.LAZY)
    private ProductEntity product;

    private BigDecimal quantity;

    private String unit;

    private boolean checked;

    private Instant createdAt;

    protected ShoppingItemEntity() {
    }

    ShoppingItemEntity(ShoppingListEntity shoppingList, ProductEntity product, ShoppingItemRequest request) {
        this.shoppingList = shoppingList;
        this.product = product;
        this.quantity = request.quantity();
        this.unit = request.unit();
        this.createdAt = Instant.now();
    }

    // Même date d'ajout, pour garder l'ordre des articles
    ShoppingItemEntity copyTo(ShoppingListEntity list) {
        ShoppingItemEntity copy = new ShoppingItemEntity();
        copy.shoppingList = list;
        copy.product = product;
        copy.quantity = quantity;
        copy.unit = unit;
        copy.createdAt = createdAt;
        return copy;
    }

    ShoppingItemResponse toResponse() {
        return new ShoppingItemResponse(id, product.getName(), product.getReference(), product.getCategory(), product.isOwned(),
                quantity, unit, checked);
    }

    // Total dans la plus grande des deux unités ; faux si elles ne s'additionnent pas : l'article ne change pas
    boolean add(BigDecimal addedQuantity, String addedUnit) {
        if (Objects.equals(unit, addedUnit)) {
            quantity = orOne(quantity).add(orOne(addedQuantity));
            return true;
        }
        if (unit == null || addedUnit == null) {
            return false;
        }
        for (Map<String, BigDecimal> units : COMPATIBLE_UNITS) {
            BigDecimal factor = units.get(unit);
            BigDecimal addedFactor = units.get(addedUnit);
            if (factor != null && addedFactor != null) {
                BigDecimal total = quantity.multiply(factor).add(addedQuantity.multiply(addedFactor));
                quantity = total.divide(factor.max(addedFactor));
                unit = factor.compareTo(addedFactor) > 0 ? unit : addedUnit;
                return true;
            }
        }
        return false;
    }

    // Sans quantité, un article compte pour un
    private static BigDecimal orOne(BigDecimal quantity) {
        return quantity == null ? BigDecimal.ONE : quantity;
    }

    void setQuantity(BigDecimal quantity, String unit) {
        this.quantity = quantity;
        this.unit = unit;
    }

    ProductEntity getProduct() {
        return product;
    }

    void setChecked(boolean checked) {
        this.checked = checked;
    }
}
