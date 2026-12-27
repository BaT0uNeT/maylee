package dev.maylee.api.tasks.task;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

// Chaque recherche filtre sur l'utilisateur : la tâche d'un autre est introuvable
public interface TaskRepository extends JpaRepository<TaskEntity, UUID> {

    List<TaskEntity> findByUserIdAndDateOrderByPosition(UUID userId, LocalDate date);

    List<TaskEntity> findByUserIdAndIdIn(UUID userId, Collection<UUID> ids);

    List<TaskEntity> findByUserIdAndDoneFalseAndDateGreaterThanEqual(UUID userId, LocalDate from);

    Optional<TaskEntity> findByIdAndUserId(UUID id, UUID userId);

    @Query("select distinct t.date from TaskEntity t where t.userId = :userId and t.date between :from and :to")
    List<LocalDate> findDates(UUID userId, LocalDate from, LocalDate to);

    // Position à donner à une tâche qu'on ajoute à ce jour, pour qu'elle s'affiche en dernier.
    // Ex. positions 0, 1, 4 → 5 ; aucune tâche ce jour-là → 0
    @Query("select coalesce(max(t.position), -1) + 1 from TaskEntity t where t.userId = :userId and t.date = :date")
    int nextPosition(UUID userId, LocalDate date);

    // Déplace toutes les tâches d'une catégorie vers une autre
    @Modifying
    @Query("update TaskEntity t set t.categoryId = :replacementId where t.userId = :userId and t.categoryId = :categoryId")
    void replaceCategory(UUID userId, UUID categoryId, UUID replacementId);

    @Query("select t.categoryId as categoryId, count(t) as total from TaskEntity t where t.userId = :userId group by t.categoryId")
    List<CategoryCount> countByCategory(UUID userId);

    interface CategoryCount {

        UUID getCategoryId();

        long getTotal();
    }
}
