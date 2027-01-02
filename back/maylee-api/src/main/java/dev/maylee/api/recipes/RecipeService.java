package dev.maylee.api.recipes;

import dev.maylee.api.recipes.dto.WeekRecipesResponse;
import dev.maylee.common.events.recipe.RecipesGenerated;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class RecipeService {

    private final RecipeRepository repository;
    private final ApplicationEventPublisher events;

    RecipeService(RecipeRepository repository, ApplicationEventPublisher events) {
        this.repository = repository;
        this.events = events;
    }

    // Sans semaine : la plus récente
    Optional<WeekRecipesResponse> findRecipes(String weekId) {
        return Optional.ofNullable(weekId).or(repository::findLatestWeekId)
                .map(repository::findByWeekIdOrderByPosition)
                .filter(recipes -> !recipes.isEmpty())
                .map(recipes -> new WeekRecipesResponse(recipes.getFirst().getWeekId(),
                        recipes.stream().map(RecipeEntity::toRecipe).toList(),
                        recipes.getFirst().getGeneratedAt()));
    }

    List<String> findWeekIds() {
        return repository.findWeekIds();
    }

    // Faux si la base a déjà une version aussi récente : un message reçu deux fois ne change rien
    @Transactional
    public boolean replaceWeek(RecipesGenerated event) {
        if (repository.existsByWeekIdAndGeneratedAtGreaterThanEqual(event.weekId(), event.generatedAt())) {
            return false;
        }
        // Remplacées en bloc : une nouvelle liste peut en avoir moins
        boolean firstTime = repository.deleteByWeekId(event.weekId()) == 0;
        repository.saveAll(IntStream.range(0, event.recipes().size())
                .mapToObj(i -> new RecipeEntity(event.weekId(), i, event.recipes().get(i), event.generatedAt()))
                .toList());
        if (firstTime) {
            events.publishEvent(new WeekRecipesReceived(event.weekId()));
        }
        return true;
    }
}
