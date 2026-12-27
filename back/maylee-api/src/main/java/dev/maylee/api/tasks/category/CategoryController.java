package dev.maylee.api.tasks.category;

import dev.maylee.api.authentication.CurrentUser;
import dev.maylee.api.tasks.category.dto.CategoryRequest;
import dev.maylee.api.tasks.category.dto.CategoryResponse;
import dev.maylee.api.tasks.category.dto.DefaultCategoryRequest;
import dev.maylee.api.tasks.dto.OrderRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/categories")
class CategoryController {

    private final CategoryService service;

    CategoryController(CategoryService service) {
        this.service = service;
    }

    @GetMapping
    List<CategoryResponse> list(@AuthenticationPrincipal CurrentUser user) {
        return service.list(user.id());
    }

    // Affiché avant de supprimer une catégorie
    @GetMapping("/task-counts")
    Map<UUID, Long> taskCounts(@AuthenticationPrincipal CurrentUser user) {
        return service.taskCounts(user.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    CategoryResponse create(@AuthenticationPrincipal CurrentUser user, @Valid @RequestBody CategoryRequest request) {
        return service.create(user.id(), request);
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void update(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id,
            @Valid @RequestBody CategoryRequest request) {
        service.update(user.id(), id, request);
    }

    @PutMapping("/order")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reorder(@AuthenticationPrincipal CurrentUser user, @Valid @RequestBody OrderRequest request) {
        service.reorder(user.id(), request.ids());
    }

    @PutMapping("/default")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void setDefault(@AuthenticationPrincipal CurrentUser user, @RequestBody DefaultCategoryRequest request) {
        service.setDefault(user.id(), request.id());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @RequestParam UUID replacementId) {
        service.delete(user.id(), id, replacementId);
    }
}
