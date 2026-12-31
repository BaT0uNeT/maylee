package dev.maylee.api.shopping.product;

import dev.maylee.api.authentication.CurrentUser;
import dev.maylee.api.shopping.product.dto.ProductResponse;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
class ProductController {

    private final ProductService service;

    ProductController(ProductService service) {
        this.service = service;
    }

    @GetMapping("/shopping-products")
    List<ProductResponse> list(@AuthenticationPrincipal CurrentUser user) {
        return service.list(user.id());
    }

    // Noms seuls, pour les applis pas encore à jour
    @GetMapping("/products")
    List<String> listNames(@AuthenticationPrincipal CurrentUser user) {
        return service.listNames(user.id());
    }
}
