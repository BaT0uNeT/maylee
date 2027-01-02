package dev.maylee.api.shopping.list;

import dev.maylee.api.shopping.list.dto.ShoppingListResponse;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "shopping_list")
public class ShoppingListEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private UUID userId;

    private String name;

    private Instant createdAt;

    // Contient les articles par défaut du compte ; cachée de « Mes listes »
    private boolean isDefault;

    // Liste créée avec les recettes de cette semaine ; absente pour les autres
    private String weekId;

    protected ShoppingListEntity() {
    }

    ShoppingListEntity(UUID userId, String name, boolean isDefault) {
        this.userId = userId;
        this.name = name;
        this.createdAt = Instant.now();
        this.isDefault = isDefault;
    }

    // Liste de la semaine
    ShoppingListEntity(UUID userId, String name, String weekId) {
        this(userId, name, false);
        this.weekId = weekId;
    }

    ShoppingListResponse toResponse() {
        return new ShoppingListResponse(id, name, weekId);
    }

    UUID getUserId() {
        return userId;
    }

    void rename(String name) {
        this.name = name;
    }
}
