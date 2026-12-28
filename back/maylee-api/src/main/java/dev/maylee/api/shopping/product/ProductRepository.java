package dev.maylee.api.shopping.product;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface ProductRepository extends JpaRepository<ProductEntity, UUID> {

    // Produits communs et produits du compte
    @Query("select p from ProductEntity p where p.userId is null or p.userId = :userId order by p.name")
    List<ProductEntity> findAvailable(UUID userId);
}
