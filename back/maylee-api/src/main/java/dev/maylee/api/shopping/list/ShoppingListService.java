package dev.maylee.api.shopping.list;

import dev.maylee.api.authentication.UserRegistered;
import dev.maylee.api.shopping.list.dto.ShoppingListRequest;
import dev.maylee.api.shopping.list.dto.ShoppingListResponse;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class ShoppingListService {

    private final ShoppingListRepository lists;

    ShoppingListService(ShoppingListRepository lists) {
        this.lists = lists;
    }

    // Un nouveau compte a déjà une liste
    @EventListener
    void onUserRegistered(UserRegistered event) {
        lists.save(new ShoppingListEntity(event.userId(), "Courses"));
    }

    @Transactional(readOnly = true)
    List<ShoppingListResponse> list(UUID userId) {
        return lists.findByUserIdOrderByCreatedAt(userId).stream().map(ShoppingListEntity::toResponse).toList();
    }

    ShoppingListResponse create(UUID userId, ShoppingListRequest request) {
        return lists.save(new ShoppingListEntity(userId, request.name().strip())).toResponse();
    }

    void rename(UUID userId, UUID id, ShoppingListRequest request) {
        find(userId, id).rename(request.name().strip());
    }

    // Ses articles sont effacés avec elle par la base
    void delete(UUID userId, UUID id) {
        ShoppingListEntity list = find(userId, id);
        if (lists.countByUserId(userId) == 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "La dernière liste ne se supprime pas");
        }
        lists.delete(list);
    }

    // Sans id, la première liste du compte ; celle d'un autre compte est introuvable
    @Transactional(readOnly = true)
    public ShoppingListEntity find(UUID userId, UUID id) {
        Optional<ShoppingListEntity> list = id == null
                ? lists.findFirstByUserIdOrderByCreatedAt(userId)
                : lists.findByIdAndUserId(id, userId);
        return list.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Liste introuvable"));
    }
}
