package dev.maylee.api.recipes;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

interface RecipeRepository extends JpaRepository<RecipeEntity, String> {

    List<RecipeEntity> findByWeekIdOrderByPosition(String weekId);

    boolean existsByWeekIdAndGeneratedAtGreaterThanEqual(String weekId, Instant generatedAt);

    // 2026-W46 se trie bien en texte : année sur 4 chiffres, semaine sur 2
    @Query("select distinct r.weekId from RecipeEntity r order by r.weekId desc")
    List<String> findWeekIds();

    @Query("select max(r.weekId) from RecipeEntity r")
    Optional<String> findLatestWeekId();

    // Renvoie le nombre de recettes effacées
    @Modifying
    @Query("delete from RecipeEntity r where r.weekId = :weekId")
    int deleteByWeekId(String weekId);
}
