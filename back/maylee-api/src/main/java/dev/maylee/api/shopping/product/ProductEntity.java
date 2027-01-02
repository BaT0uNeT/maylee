package dev.maylee.api.shopping.product;

import dev.maylee.api.shopping.product.dto.ProductCategory;
import dev.maylee.api.shopping.product.dto.ProductResponse;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "product")
public class ProductEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // Absent : produit commun à tous les comptes
    private UUID userId;

    private String name;

    @Enumerated(EnumType.STRING)
    private ProductCategory category;

    // Numéro de la fiche sur lidl.fr ; absent si ce n'est pas un produit Lidl
    private String reference;

    protected ProductEntity() {
    }

    ProductEntity(UUID userId, String name) {
        this.userId = userId;
        this.name = name;
        this.category = ProductCategory.OTHER;
    }

    ProductResponse toResponse() {
        return new ProductResponse(name, category);
    }

    public String getName() {
        return name;
    }

    public ProductCategory getCategory() {
        return category;
    }

    public void setCategory(ProductCategory category) {
        this.category = category;
    }

    public String getReference() {
        return reference;
    }

    // Saisi par un compte, et non commun à tous
    public boolean isOwned() {
        return userId != null;
    }
}
