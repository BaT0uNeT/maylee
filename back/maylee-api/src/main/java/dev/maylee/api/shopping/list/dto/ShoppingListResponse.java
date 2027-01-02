package dev.maylee.api.shopping.list.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.UUID;

// Semaine absente : champ absent du JSON
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ShoppingListResponse(UUID id, String name, String weekId) {
}
