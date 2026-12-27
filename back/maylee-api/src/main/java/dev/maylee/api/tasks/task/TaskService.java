package dev.maylee.api.tasks.task;

import dev.maylee.api.tasks.category.CategoryRepository;
import dev.maylee.api.tasks.task.dto.TaskRequest;
import dev.maylee.api.tasks.task.dto.TaskResponse;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
class TaskService {

    private final TaskRepository tasks;
    private final CategoryRepository categories;

    TaskService(TaskRepository tasks, CategoryRepository categories) {
        this.tasks = tasks;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    List<TaskResponse> listForDay(UUID userId, LocalDate day) {
        return tasks.findByUserIdAndDateOrderByPosition(userId, day).stream().map(TaskEntity::toResponse).toList();
    }

    @Transactional(readOnly = true)
    List<LocalDate> datesWithTasks(UUID userId, LocalDate from, LocalDate to) {
        return tasks.findDates(userId, from, to);
    }

    @Transactional(readOnly = true)
    List<TaskResponse> listPending(UUID userId, LocalDate from) {
        return tasks.findByUserIdAndDoneFalseAndDateGreaterThanEqual(userId, from).stream()
                .map(TaskEntity::toResponse)
                .toList();
    }

    TaskResponse create(UUID userId, TaskRequest request) {
        checkCategory(userId, request.categoryId());
        int position = tasks.nextPosition(userId, request.date());
        return tasks.save(new TaskEntity(userId, request, position)).toResponse();
    }

    void update(UUID userId, UUID id, TaskRequest request) {
        TaskEntity task = find(userId, id);
        checkCategory(userId, request.categoryId());
        // Changement de jour : la tâche passe à la fin du nouveau
        if (!task.getDate().equals(request.date())) {
            task.setPosition(tasks.nextPosition(userId, request.date()));
        }
        task.update(request);
    }

    void setDone(UUID userId, UUID id, boolean done) {
        find(userId, id).setDone(done);
    }

    void delete(UUID userId, UUID id) {
        tasks.delete(find(userId, id));
    }

    void reorder(UUID userId, List<UUID> ids) {
        tasks.findByUserIdAndIdIn(userId, ids).forEach(task -> task.setPosition(ids.indexOf(task.getId())));
    }

    private TaskEntity find(UUID userId, UUID id) {
        return tasks.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tâche introuvable"));
    }

    // Empêche de ranger une tâche dans la catégorie d'un autre compte
    private void checkCategory(UUID userId, UUID categoryId) {
        if (!categories.existsByIdAndUserId(categoryId, userId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Catégorie inconnue");
        }
    }
}
