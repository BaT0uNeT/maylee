package dev.maylee.api.recipes;

import dev.maylee.api.recipes.dto.WeekRecipesResponse;
import dev.maylee.api.recipes.kafka.FetchRequester;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * Recettes déjà calculées, lues dans Postgres : l'API ne parle aux workers que par Kafka.
 * Mêmes recettes pour tous tant qu'il n'y a pas de profils.
 */
@RestController
@RequestMapping("/api")
class RecipesController {

    private final RecipeService service;
    private final FetchRequester requester;

    RecipesController(RecipeService service, FetchRequester requester) {
        this.service = service;
        this.requester = requester;
    }

    @GetMapping("/recipes/suggestions")
    WeekRecipesResponse suggestions(@RequestParam(required = false) String week) {
        return service.findRecipes(week)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Aucune recette pour cette semaine"));
    }

    @GetMapping("/recipes/weeks")
    List<String> weeks() {
        return service.findWeekIds();
    }

    // 202 : la demande est partie, les recettes arriveront plus tard par Kafka
    @PostMapping("/admin/recipes/refresh")
    @ResponseStatus(HttpStatus.ACCEPTED)
    void refresh() throws InterruptedException {
        requester.requestCurrentWeek();
    }
}
