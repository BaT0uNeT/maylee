package dev.maylee.api.recipes;

import dev.maylee.common.events.recipe.RecipesGenerated;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class RecipeService {

    private final RecipeRepository repository;

    RecipeService(RecipeRepository repository) {
        this.repository = repository;
    }

    // Sans semaine : la plus récente
    Optional<RecipesGenerated> findRecipes(String weekId) {
        return Optional.ofNullable(weekId).or(repository::findLatestWeekId)
                .map(repository::findByWeekIdOrderByPosition)
                .filter(recipes -> !recipes.isEmpty())
                .map(recipes -> new RecipesGenerated(recipes.getFirst().getWeekId(),
                        recipes.stream().map(RecipeEntity::toRecipe).toList(),
                        recipes.getFirst().getGeneratedAt()));
    }

    List<String> findWeekIds() {
        return repository.findWeekIds();
    }
}
