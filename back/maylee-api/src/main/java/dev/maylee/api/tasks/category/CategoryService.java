package dev.maylee.api.tasks.category;

import dev.maylee.api.authentication.UserRegistered;
import dev.maylee.api.tasks.category.dto.CategoryRequest;
import dev.maylee.api.tasks.category.dto.CategoryResponse;
import dev.maylee.api.tasks.task.TaskRepository;
import dev.maylee.api.tasks.task.TaskRepository.CategoryCount;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
class CategoryService {

    private final CategoryRepository categories;
    private final TaskRepository tasks;

    CategoryService(CategoryRepository categories, TaskRepository tasks) {
        this.categories = categories;
        this.tasks = tasks;
    }

    // Donne ses catégories de départ à un nouveau compte.
    // Même transaction que l'inscription : si l'une échoue, l'autre est annulée
    @EventListener
    void onUserRegistered(UserRegistered event) {
        UUID userId = event.userId();
        categories.saveAll(List.of(
                new CategoryEntity(userId, "Santé", 2, 0),
                new CategoryEntity(userId, "Travail", 3, 1),
                new CategoryEntity(userId, "Sport", 1, 2)));
    }

    @Transactional(readOnly = true)
    List<CategoryResponse> list(UUID userId) {
        return categories.findByUserIdOrderByPosition(userId).stream().map(CategoryEntity::toResponse).toList();
    }

    // Id de la catégorie → nombre de tâches ; une catégorie sans tâche est absente
    @Transactional(readOnly = true)
    Map<UUID, Long> taskCounts(UUID userId) {
        return tasks.countByCategory(userId).stream()
                .collect(Collectors.toMap(CategoryCount::getCategoryId, CategoryCount::getTotal));
    }

    CategoryResponse create(UUID userId, CategoryRequest request) {
        int position = categories.nextPosition(userId);
        return categories.save(new CategoryEntity(userId, request.label(), request.color(), position)).toResponse();
    }

    void update(UUID userId, UUID id, CategoryRequest request) {
        find(userId, id).update(request.label(), request.color());
    }

    void reorder(UUID userId, List<UUID> ids) {
        categories.findByUserIdAndIdIn(userId, ids)
                .forEach(category -> category.setPosition(ids.indexOf(category.getId())));
    }

    // `id` devient la seule catégorie par défaut ; null : plus aucune
    void setDefault(UUID userId, UUID id) {
        if (id != null) {
            find(userId, id);
        }
        categories.findByUserIdOrderByPosition(userId)
                .forEach(category -> category.setDefault(category.getId().equals(id)));
    }

    // Les tâches de la catégorie supprimée passent dans la remplaçante
    void delete(UUID userId, UUID id, UUID replacementId) {
        CategoryEntity category = find(userId, id);
        if (id.equals(replacementId) || !categories.existsByIdAndUserId(replacementId, userId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Catégorie de remplacement invalide");
        }
        tasks.replaceCategory(userId, id, replacementId);
        categories.delete(category);
    }

    private CategoryEntity find(UUID userId, UUID id) {
        return categories.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Catégorie introuvable"));
    }
}
