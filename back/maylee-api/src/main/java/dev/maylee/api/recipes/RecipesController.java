package dev.maylee.api.recipes;

import dev.maylee.common.events.recipe.RecipesGenerated;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Recettes déjà calculées, lues dans Postgres : l'API ne parle jamais aux workers.
 * Mêmes recettes pour tous tant qu'il n'y a pas de profils (K10).
 */
@RestController
@RequestMapping("/api/recipes")
class RecipesController {

    private final RecipeService service;

    RecipesController(RecipeService service) {
        this.service = service;
    }

    @GetMapping("/suggestions")
    RecipesGenerated suggestions(@RequestParam(required = false) String week) {
        return service.findRecipes(week)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Aucune recette pour cette semaine"));
    }

    @GetMapping("/weeks")
    List<String> weeks() {
        return service.findWeekIds();
    }
}
