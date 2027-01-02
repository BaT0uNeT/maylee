package dev.maylee.api.shopping.list;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface ShoppingListRepository extends JpaRepository<ShoppingListEntity, UUID> {

    List<ShoppingListEntity> findByUserIdAndIsDefaultFalseOrderByCreatedAt(UUID userId);

    Optional<ShoppingListEntity> findFirstByUserIdAndIsDefaultFalseOrderByCreatedAt(UUID userId);

    Optional<ShoppingListEntity> findByIdAndUserId(UUID id, UUID userId);

    Optional<ShoppingListEntity> findByIdAndUserIdAndIsDefaultFalse(UUID id, UUID userId);

    Optional<ShoppingListEntity> findByUserIdAndIsDefaultTrue(UUID userId);

    List<ShoppingListEntity> findByIsDefaultTrue();

    long countByUserIdAndIsDefaultFalse(UUID userId);
}
