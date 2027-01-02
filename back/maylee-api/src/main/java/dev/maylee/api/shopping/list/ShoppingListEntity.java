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

    protected ShoppingListEntity() {
    }

    ShoppingListEntity(UUID userId, String name, boolean isDefault) {
        this.userId = userId;
        this.name = name;
        this.createdAt = Instant.now();
        this.isDefault = isDefault;
    }

    ShoppingListResponse toResponse() {
        return new ShoppingListResponse(id, name);
    }

    void rename(String name) {
        this.name = name;
    }
}
