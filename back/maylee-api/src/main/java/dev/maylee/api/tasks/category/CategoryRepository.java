package dev.maylee.api.tasks.category;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

// Chaque recherche filtre sur l'utilisateur : la catégorie d'un autre est introuvable
public interface CategoryRepository extends JpaRepository<CategoryEntity, UUID> {

    List<CategoryEntity> findByUserIdOrderByPosition(UUID userId);

    List<CategoryEntity> findByUserIdAndIdIn(UUID userId, Collection<UUID> ids);

    Optional<CategoryEntity> findByIdAndUserId(UUID id, UUID userId);

    boolean existsByIdAndUserId(UUID id, UUID userId);

    // Position à donner à une nouvelle catégorie, pour qu'elle s'affiche en dernier.
    // Ex. positions 0, 1, 4 → 5 ; aucune catégorie → 0
    @Query("select coalesce(max(c.position), -1) + 1 from CategoryEntity c where c.userId = :userId")
    int nextPosition(UUID userId);
}
