package dev.maylee.api.tasks.task.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

// Description ou heure absente : champ absent du JSON
@JsonInclude(JsonInclude.Include.NON_NULL)
public record TaskResponse(
        UUID id,
        String title,
        String description,
        LocalDate date,
        @JsonFormat(pattern = "HH:mm") LocalTime startTime,
        UUID categoryId,
        Priority priority,
        boolean done,
        int order,
        Instant createdAt) {
}
