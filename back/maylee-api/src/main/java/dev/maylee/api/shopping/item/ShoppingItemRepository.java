package dev.maylee.api.shopping.item;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

interface ShoppingItemRepository extends JpaRepository<ShoppingItemEntity, UUID> {

    // Produits chargés dans la même requête, pour lire leur nom
    @EntityGraph(attributePaths = "product")
    List<ShoppingItemEntity> findByUserIdOrderByCreatedAt(UUID userId);

    Optional<ShoppingItemEntity> findByIdAndUserId(UUID id, UUID userId);

    void deleteByUserIdAndCheckedTrue(UUID userId);
}
