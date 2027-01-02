package dev.maylee.api.shopping.item;

import dev.maylee.api.shopping.item.dto.ShoppingItemRequest;
import dev.maylee.api.shopping.item.dto.ShoppingItemResponse;
import dev.maylee.api.shopping.item.dto.ShoppingItemUpdateRequest;
import dev.maylee.api.shopping.list.ShoppingListCreated;
import dev.maylee.api.shopping.list.ShoppingListEntity;
import dev.maylee.api.shopping.list.ShoppingListService;
import dev.maylee.api.shopping.product.ProductEntity;
import dev.maylee.api.shopping.product.ProductService;
import java.util.List;
import java.util.UUID;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
class ShoppingItemService {

    private final ShoppingItemRepository items;
    private final ShoppingListService lists;
    private final ProductService products;

    ShoppingItemService(ShoppingItemRepository items, ShoppingListService lists, ProductService products) {
        this.items = items;
        this.lists = lists;
        this.products = products;
    }

    @EventListener
    void onShoppingListCreated(ShoppingListCreated event) {
        items.saveAll(items.findByShoppingListOrderByCreatedAt(event.defaults()).stream()
                .map(item -> item.copyTo(event.list())).toList());
    }

    @Transactional(readOnly = true)
    List<ShoppingItemResponse> list(UUID userId, UUID listId) {
        return items.findByShoppingListOrderByCreatedAt(lists.find(userId, listId)).stream()
                .map(ShoppingItemEntity::toResponse).toList();
    }

    // Le même produit encore à acheter reçoit la quantité, si les unités s'additionnent ; sinon, nouvelle ligne
    ShoppingItemResponse create(UUID userId, UUID listId, ShoppingItemRequest request) {
        ShoppingListEntity list = lists.find(userId, listId);
        ProductEntity product = products.findOrCreate(userId, request.name());
        for (ShoppingItemEntity item : items.findByShoppingListAndProductAndCheckedFalseOrderByCreatedAt(list, product)) {
            if (item.add(request.quantity(), request.unit())) {
                return item.toResponse();
            }
        }
        return items.save(new ShoppingItemEntity(list, product, request)).toResponse();
    }

    void update(UUID userId, UUID id, ShoppingItemUpdateRequest request) {
        ShoppingItemEntity item = find(userId, id);
        item.setQuantity(request.quantity(), request.unit());
        products.setCategory(item.getProduct(), request.category());
    }

    void setChecked(UUID userId, UUID id, boolean checked) {
        find(userId, id).setChecked(checked);
    }

    void delete(UUID userId, UUID id) {
        items.delete(find(userId, id));
    }

    // L'article d'un autre compte est introuvable
    private ShoppingItemEntity find(UUID userId, UUID id) {
        return items.findByIdAndShoppingListUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Article introuvable"));
    }
}
