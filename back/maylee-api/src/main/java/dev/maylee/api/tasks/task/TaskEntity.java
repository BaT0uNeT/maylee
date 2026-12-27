package dev.maylee.api.tasks.task;

import dev.maylee.api.tasks.task.dto.Priority;
import dev.maylee.api.tasks.task.dto.TaskRequest;
import dev.maylee.api.tasks.task.dto.TaskResponse;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "task")
class TaskEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private UUID userId;

    private UUID categoryId;

    private String title;

    private String description;

    private LocalDate date;

    private LocalTime startTime;

    @Enumerated(EnumType.STRING)
    private Priority priority;

    private boolean done;

    // Ordre d'affichage dans la journée, choisi par l'utilisateur : 0 = en premier
    private int position;

    private Instant createdAt;

    protected TaskEntity() {
    }

    TaskEntity(UUID userId, TaskRequest request, int position) {
        this.userId = userId;
        this.position = position;
        this.createdAt = Instant.now();
        update(request);
    }

    void update(TaskRequest request) {
        this.title = request.title().strip();
        this.description = request.description();
        this.date = request.date();
        this.startTime = request.startTime();
        this.categoryId = request.categoryId();
        this.priority = request.priority();
    }

    TaskResponse toResponse() {
        return new TaskResponse(id, title, description, date, startTime, categoryId, priority, done, position, createdAt);
    }

    UUID getId() {
        return id;
    }

    LocalDate getDate() {
        return date;
    }

    void setDone(boolean done) {
        this.done = done;
    }

    void setPosition(int position) {
        this.position = position;
    }
}
