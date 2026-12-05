package dev.maylee.api.recipes;

import dev.maylee.common.events.recipe.RecipesSuggested;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Recettes déjà calculées, lues dans Postgres : l'API ne parle jamais aux workers.
 * L'utilisateur vient de l'en-tête {@code X-User-Id} en attendant une vraie authentification.
 */
@RestController
@RequestMapping("/api/recipes")
class RecipesController {

    private final RecipeSuggestionService service;

    RecipesController(RecipeSuggestionService service) {
        this.service = service;
    }

    @GetMapping("/suggestions")
    RecipesSuggested suggestions(@RequestHeader("X-User-Id") String userId,
                                 @RequestParam(required = false) String week) {
        return service.findSuggestions(userId, week)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Aucune recette pour cette semaine"));
    }

    @GetMapping("/weeks")
    List<String> weeks(@RequestHeader("X-User-Id") String userId) {
        return service.findWeekIds(userId);
    }
}
