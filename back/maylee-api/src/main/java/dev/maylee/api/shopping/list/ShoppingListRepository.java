package dev.maylee.api.shopping.list;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface ShoppingListRepository extends JpaRepository<ShoppingListEntity, UUID> {

    List<ShoppingListEntity> findByUserIdOrderByCreatedAt(UUID userId);

    Optional<ShoppingListEntity> findFirstByUserIdOrderByCreatedAt(UUID userId);

    Optional<ShoppingListEntity> findByIdAndUserId(UUID id, UUID userId);

    long countByUserId(UUID userId);
}
