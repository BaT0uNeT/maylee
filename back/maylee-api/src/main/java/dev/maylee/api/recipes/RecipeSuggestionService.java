package dev.maylee.api.recipes;

import dev.maylee.common.events.recipe.RecipesSuggested;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class RecipeSuggestionService {

    private final RecipeSuggestionRepository repository;

    RecipeSuggestionService(RecipeSuggestionRepository repository) {
        this.repository = repository;
    }

    // Sans semaine : la plus récente
    Optional<RecipesSuggested> findSuggestions(String userId, String weekId) {
        Optional<RecipeSuggestion> suggestion = weekId == null
                ? repository.findFirstByUserIdOrderByWeekIdDesc(userId)
                : repository.findByUserIdAndWeekId(userId, weekId);
        return suggestion.map(RecipeSuggestion::toRecipesSuggested);
    }

    List<String> findWeekIds(String userId) {
        return repository.findWeekIds(userId);
    }
}
