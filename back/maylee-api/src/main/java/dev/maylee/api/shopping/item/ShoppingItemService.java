package dev.maylee.api.shopping.item;

import dev.maylee.api.shopping.item.dto.ShoppingItemRequest;
import dev.maylee.api.shopping.item.dto.ShoppingItemResponse;
import dev.maylee.api.shopping.product.ProductEntity;
import dev.maylee.api.shopping.product.ProductService;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
class ShoppingItemService {

    private final ShoppingItemRepository items;
    private final ProductService products;

    ShoppingItemService(ShoppingItemRepository items, ProductService products) {
        this.items = items;
        this.products = products;
    }

    @Transactional(readOnly = true)
    List<ShoppingItemResponse> list(UUID userId) {
        return items.findByUserIdOrderByCreatedAt(userId).stream().map(ShoppingItemEntity::toResponse).toList();
    }

    // Le même produit encore à acheter reçoit la quantité, si les unités s'additionnent ; sinon, nouvelle ligne
    ShoppingItemResponse create(UUID userId, ShoppingItemRequest request) {
        ProductEntity product = products.findOrCreate(userId, request.name());
        for (ShoppingItemEntity item : items.findByUserIdAndProductAndCheckedFalseOrderByCreatedAt(userId, product)) {
            if (item.add(request.quantity(), request.unit())) {
                return item.toResponse();
            }
        }
        return items.save(new ShoppingItemEntity(userId, product, request)).toResponse();
    }

    void setChecked(UUID userId, UUID id, boolean checked) {
        find(userId, id).setChecked(checked);
    }

    void delete(UUID userId, UUID id) {
        items.delete(find(userId, id));
    }

    void deleteChecked(UUID userId) {
        items.deleteByUserIdAndCheckedTrue(userId);
    }

    // L'article d'un autre compte est introuvable
    private ShoppingItemEntity find(UUID userId, UUID id) {
        return items.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Article introuvable"));
    }
}
