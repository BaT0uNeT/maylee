package dev.maylee.api.shopping.product;

import dev.maylee.api.shopping.product.dto.ProductCategory;
import dev.maylee.api.shopping.product.dto.ProductResponse;
import dev.maylee.common.product.ProductKeys;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class ProductService {

    private final ProductRepository products;

    ProductService(ProductRepository products) {
        this.products = products;
    }

    @Transactional(readOnly = true)
    List<String> listNames(UUID userId) {
        return products.findAvailable(userId).stream().map(ProductEntity::getName).toList();
    }

    @Transactional(readOnly = true)
    List<ProductResponse> list(UUID userId) {
        return products.findAvailable(userId).stream().map(ProductEntity::toResponse).toList();
    }

    // Un nom encore inconnu devient un produit du compte, proposé la prochaine fois
    public ProductEntity findOrCreate(UUID userId, String name) {
        String key = ProductKeys.normalize(name);
        return products.findAvailable(userId).stream()
                .filter(product -> ProductKeys.normalize(product.getName()).equals(key))
                .findFirst()
                .orElseGet(() -> products.save(new ProductEntity(userId, name.strip())));
    }

    public void setCategory(ProductEntity product, ProductCategory category) {
        if (product.getCategory() == category) {
            return;
        }
        if (!product.isOwned()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "La catégorie d'un produit commun ne change pas");
        }
        product.setCategory(category);
    }
}
