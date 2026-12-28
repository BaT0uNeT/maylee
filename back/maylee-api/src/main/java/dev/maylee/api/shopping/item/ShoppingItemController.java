package dev.maylee.api.shopping.item;

import dev.maylee.api.authentication.CurrentUser;
import dev.maylee.api.shopping.item.dto.CheckedRequest;
import dev.maylee.api.shopping.item.dto.ShoppingItemRequest;
import dev.maylee.api.shopping.item.dto.ShoppingItemResponse;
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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/shopping-items")
class ShoppingItemController {

    private final ShoppingItemService service;

    ShoppingItemController(ShoppingItemService service) {
        this.service = service;
    }

    @GetMapping
    List<ShoppingItemResponse> list(@AuthenticationPrincipal CurrentUser user) {
        return service.list(user.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ShoppingItemResponse create(@AuthenticationPrincipal CurrentUser user, @Valid @RequestBody ShoppingItemRequest request) {
        return service.create(user.id(), request);
    }

    @PutMapping("/{id}/checked")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void setChecked(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @RequestBody CheckedRequest request) {
        service.setChecked(user.id(), id, request.checked());
    }

    // Vide le panier
    @DeleteMapping("/checked")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteChecked(@AuthenticationPrincipal CurrentUser user) {
        service.deleteChecked(user.id());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        service.delete(user.id(), id);
    }
}
