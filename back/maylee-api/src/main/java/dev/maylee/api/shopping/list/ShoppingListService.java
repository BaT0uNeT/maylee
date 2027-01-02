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

    // Un nouveau compte a déjà une liste, et celle de ses articles par défaut
    @EventListener
    void onUserRegistered(UserRegistered event) {
        lists.save(new ShoppingListEntity(event.userId(), "Courses", false));
        lists.save(new ShoppingListEntity(event.userId(), "Articles par défaut", true));
    }

    @Transactional(readOnly = true)
    List<ShoppingListResponse> list(UUID userId) {
        return lists.findByUserIdAndIsDefaultFalseOrderByCreatedAt(userId).stream().map(ShoppingListEntity::toResponse).toList();
    }

    @Transactional(readOnly = true)
    ShoppingListResponse findDefault(UUID userId) {
        return orNotFound(lists.findByUserIdAndIsDefaultTrue(userId)).toResponse();
    }

    ShoppingListResponse create(UUID userId, ShoppingListRequest request) {
        return lists.save(new ShoppingListEntity(userId, request.name().strip(), false)).toResponse();
    }

    void rename(UUID userId, UUID id, ShoppingListRequest request) {
        findEditable(userId, id).rename(request.name().strip());
    }

    // Ses articles sont effacés avec elle par la base
    void delete(UUID userId, UUID id) {
        ShoppingListEntity list = findEditable(userId, id);
        if (lists.countByUserIdAndIsDefaultFalse(userId) == 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "La dernière liste ne se supprime pas");
        }
        lists.delete(list);
    }

    // Sans id, la première liste du compte ; celle d'un autre compte est introuvable
    @Transactional(readOnly = true)
    public ShoppingListEntity find(UUID userId, UUID id) {
        return orNotFound(id == null
                ? lists.findFirstByUserIdAndIsDefaultFalseOrderByCreatedAt(userId)
                : lists.findByIdAndUserId(id, userId));
    }

    // La liste des articles par défaut ne se renomme pas et ne se supprime pas
    private ShoppingListEntity findEditable(UUID userId, UUID id) {
        return orNotFound(lists.findByIdAndUserIdAndIsDefaultFalse(id, userId));
    }

    private static ShoppingListEntity orNotFound(Optional<ShoppingListEntity> list) {
        return list.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Liste introuvable"));
    }
}
