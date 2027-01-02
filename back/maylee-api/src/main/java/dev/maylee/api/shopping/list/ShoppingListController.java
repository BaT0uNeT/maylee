package dev.maylee.api.shopping.list;

import dev.maylee.api.authentication.CurrentUser;
import dev.maylee.api.shopping.list.dto.ShoppingListRequest;
import dev.maylee.api.shopping.list.dto.ShoppingListResponse;
import jakarta.validation.Valid;
import java.util.List;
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
@RequestMapping("/api/shopping-lists")
class ShoppingListController {

    private final ShoppingListService service;

    ShoppingListController(ShoppingListService service) {
        this.service = service;
    }

    @GetMapping
    List<ShoppingListResponse> list(@AuthenticationPrincipal CurrentUser user) {
        return service.list(user.id());
    }

    // Ses articles passent par les routes des articles, avec son id
    @GetMapping("/default")
    ShoppingListResponse findDefault(@AuthenticationPrincipal CurrentUser user) {
        return service.findDefault(user.id());
    }

    // Sans paramètre, une liste vide
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ShoppingListResponse create(@AuthenticationPrincipal CurrentUser user, @Valid @RequestBody ShoppingListRequest request,
            @RequestParam(defaultValue = "false") boolean withDefaults) {
        return service.create(user.id(), request, withDefaults);
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void rename(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id,
            @Valid @RequestBody ShoppingListRequest request) {
        service.rename(user.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        service.delete(user.id(), id);
    }
}
