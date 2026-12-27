package dev.maylee.api.tasks.dto;

import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

// Tous les ids, dans le nouvel ordre d'affichage
public record OrderRequest(@NotNull List<UUID> ids) {
}
