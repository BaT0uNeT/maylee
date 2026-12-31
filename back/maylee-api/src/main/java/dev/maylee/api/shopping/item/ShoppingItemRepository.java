package dev.maylee.api.shopping.item;

import dev.maylee.api.shopping.list.ShoppingListEntity;
import dev.maylee.api.shopping.product.ProductEntity;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

interface ShoppingItemRepository extends JpaRepository<ShoppingItemEntity, UUID> {

    // Produits chargés dans la même requête, pour lire leur nom et leur catégorie
    @EntityGraph(attributePaths = "product")
    List<ShoppingItemEntity> findByShoppingListOrderByCreatedAt(ShoppingListEntity shoppingList);

    List<ShoppingItemEntity> findByShoppingListAndProductAndCheckedFalseOrderByCreatedAt(
            ShoppingListEntity shoppingList, ProductEntity product);

    Optional<ShoppingItemEntity> findByIdAndShoppingListUserId(UUID id, UUID userId);
}
