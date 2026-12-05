package dev.maylee.api.recipes;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

interface RecipeSuggestionRepository extends JpaRepository<RecipeSuggestion, Long> {

    Optional<RecipeSuggestion> findByUserIdAndWeekId(String userId, String weekId);

    // 2026-W46 se trie bien en texte : année sur 4 chiffres, semaine sur 2
    Optional<RecipeSuggestion> findFirstByUserIdOrderByWeekIdDesc(String userId);

    @Query("select s.weekId from RecipeSuggestion s where s.userId = :userId order by s.weekId desc")
    List<String> findWeekIds(String userId);

    // Insère, ou remplace si l'événement est plus récent ; renvoie 0 si une version aussi récente est déjà là
    @Modifying
    @Query(nativeQuery = true, value = """
            insert into recipe_suggestion (user_id, week_id, recipes, generated_at, updated_at)
            values (:userId, :weekId, cast(:recipes as jsonb), :generatedAt, now())
            on conflict (user_id, week_id) do update
                set recipes = excluded.recipes,
                    generated_at = excluded.generated_at,
                    updated_at = now()
                where recipe_suggestion.generated_at < excluded.generated_at
            """)
    int upsert(String userId, String weekId, String recipes, Instant generatedAt);
}
