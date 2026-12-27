package dev.maylee.api.tasks.task.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record TaskRequest(
        @NotBlank String title,
        @Size(max = 200) String description,
        @NotNull LocalDate date,
        @JsonFormat(pattern = "HH:mm") LocalTime startTime,
        @NotNull UUID categoryId,
        @NotNull Priority priority) {
}
