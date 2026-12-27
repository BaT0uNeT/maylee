package dev.maylee.api.tasks.category;

import dev.maylee.api.tasks.category.dto.CategoryResponse;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "category")
class CategoryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private UUID userId;

    private String label;

    // Numéro dans la palette du front, de 1 à 8
    private int color;

    // Ordre d'affichage dans la liste des catégories : 0 = en premier
    private int position;

    // Présélectionnée dans « Nouvelle tâche »
    private boolean isDefault;

    protected CategoryEntity() {
    }

    CategoryEntity(UUID userId, String label, int color, int position) {
        this.userId = userId;
        this.position = position;
        update(label, color);
    }

    void update(String label, int color) {
        this.label = label.strip();
        this.color = color;
    }

    CategoryResponse toResponse() {
        return new CategoryResponse(id, label, color, position, isDefault);
    }

    UUID getId() {
        return id;
    }

    void setPosition(int position) {
        this.position = position;
    }

    void setDefault(boolean isDefault) {
        this.isDefault = isDefault;
    }
}
