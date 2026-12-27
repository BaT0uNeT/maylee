package dev.maylee.api.tasks.task;

import dev.maylee.api.authentication.CurrentUser;
import dev.maylee.api.tasks.dto.OrderRequest;
import dev.maylee.api.tasks.task.dto.DoneRequest;
import dev.maylee.api.tasks.task.dto.TaskRequest;
import dev.maylee.api.tasks.task.dto.TaskResponse;
import jakarta.validation.Valid;
import java.time.LocalDate;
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
@RequestMapping("/api/tasks")
class TaskController {

    private final TaskService service;

    TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    List<TaskResponse> listForDay(@AuthenticationPrincipal CurrentUser user, @RequestParam LocalDate day) {
        return service.listForDay(user.id(), day);
    }

    // Jours qui ont au moins une tâche, pour afficher les points du calendrier
    @GetMapping("/dates")
    List<LocalDate> datesWithTasks(@AuthenticationPrincipal CurrentUser user, @RequestParam LocalDate from,
            @RequestParam LocalDate to) {
        return service.datesWithTasks(user.id(), from, to);
    }

    // Tâches non cochées à partir de ce jour, pour programmer les rappels
    @GetMapping("/pending")
    List<TaskResponse> listPending(@AuthenticationPrincipal CurrentUser user, @RequestParam LocalDate from) {
        return service.listPending(user.id(), from);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    TaskResponse create(@AuthenticationPrincipal CurrentUser user, @Valid @RequestBody TaskRequest request) {
        return service.create(user.id(), request);
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void update(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @Valid @RequestBody TaskRequest request) {
        service.update(user.id(), id, request);
    }

    @PutMapping("/{id}/done")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void setDone(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id, @RequestBody DoneRequest request) {
        service.setDone(user.id(), id, request.done());
    }

    @PutMapping("/order")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reorder(@AuthenticationPrincipal CurrentUser user, @Valid @RequestBody OrderRequest request) {
        service.reorder(user.id(), request.ids());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        service.delete(user.id(), id);
    }
}
