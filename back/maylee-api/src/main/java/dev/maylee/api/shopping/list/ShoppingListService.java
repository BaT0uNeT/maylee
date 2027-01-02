package dev.maylee.api.shopping.list;

import dev.maylee.api.authentication.UserRegistered;
import dev.maylee.api.recipes.WeekRecipesReceived;
import dev.maylee.api.shopping.list.dto.ShoppingListRequest;
import dev.maylee.api.shopping.list.dto.ShoppingListResponse;
import dev.maylee.common.week.WeekIds;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class ShoppingListService {

    private static final DateTimeFormatter MONTH = DateTimeFormatter.ofPattern("MMMM", Locale.FRENCH);

    private final ShoppingListRepository lists;
    private final ApplicationEventPublisher events;

    ShoppingListService(ShoppingListRepository lists, ApplicationEventPublisher events) {
        this.lists = lists;
        this.events = events;
    }

    // Un nouveau compte a déjà une liste, et celle de ses articles par défaut
    @EventListener
    void onUserRegistered(UserRegistered event) {
        lists.save(new ShoppingListEntity(event.userId(), "Courses", false));
        lists.save(new ShoppingListEntity(event.userId(), "Articles par défaut", true));
    }

    // Chaque compte reçoit la liste de la semaine en cours, avec ses articles par défaut
    @EventListener
    void onWeekRecipesReceived(WeekRecipesReceived event) {
        if (!event.weekId().equals(WeekIds.current())) {
            return;
        }
        String name = weekName(event.weekId());
        for (ShoppingListEntity defaults : lists.findByIsDefaultTrue()) {
            saveWithDefaults(new ShoppingListEntity(defaults.getUserId(), name, event.weekId()), defaults);
        }
    }

    @Transactional(readOnly = true)
    List<ShoppingListResponse> list(UUID userId) {
        return lists.findByUserIdAndIsDefaultFalseOrderByCreatedAt(userId).stream().map(ShoppingListEntity::toResponse).toList();
    }

    @Transactional(readOnly = true)
    ShoppingListResponse findDefault(UUID userId) {
        return defaults(userId).toResponse();
    }

    ShoppingListResponse create(UUID userId, ShoppingListRequest request, boolean withDefaults) {
        ShoppingListEntity list = new ShoppingListEntity(userId, request.name().strip(), false);
        return (withDefaults ? saveWithDefaults(list, defaults(userId)) : lists.save(list)).toResponse();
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

    private ShoppingListEntity saveWithDefaults(ShoppingListEntity list, ShoppingListEntity defaults) {
        ShoppingListEntity saved = lists.save(list);
        events.publishEvent(new ShoppingListCreated(saved, defaults));
        return saved;
    }

    // « Semaine du 7 janvier », « Semaine du 1er avril » : le jeudi, premier jour des promos
    private static String weekName(String weekId) {
        LocalDate thursday = WeekIds.monday(weekId).plusDays(3);
        String day = thursday.getDayOfMonth() == 1 ? "1er" : String.valueOf(thursday.getDayOfMonth());
        return "Semaine du %s %s".formatted(day, MONTH.format(thursday));
    }

    private ShoppingListEntity defaults(UUID userId) {
        return orNotFound(lists.findByUserIdAndIsDefaultTrue(userId));
    }

    // La liste des articles par défaut ne se renomme pas et ne se supprime pas
    private ShoppingListEntity findEditable(UUID userId, UUID id) {
        return orNotFound(lists.findByIdAndUserIdAndIsDefaultFalse(id, userId));
    }

    private static ShoppingListEntity orNotFound(Optional<ShoppingListEntity> list) {
        return list.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Liste introuvable"));
    }
}
