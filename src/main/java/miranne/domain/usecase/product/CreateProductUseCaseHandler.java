package miranne.domain.usecase.product;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.common.StockStatus;
import miranne.domain.model.product.Product;
import miranne.domain.service.CategoryService;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class CreateProductUseCaseHandler extends UseCaseHandler<Product, CreateProductRequest> {

    private final ProductService productService;
    private final CategoryService categoryService;

    @Override
    protected Product execute(CreateProductRequest input) {
        categoryService.findById(input.categoryId());

        String slug = generateSlug(input.name());
        if (productService.existsBySlug(slug)) {
            slug = slug + "-" + UUID.randomUUID().toString().substring(0, 8);
        }

        Instant now = Instant.now();

        Product product = new Product(
                UUID.randomUUID(),
                input.name(),
                slug,
                input.description(),
                input.sku(),
                input.price(),
                input.discountPercentage(),
                StockStatus.OUT_OF_STOCK,
                0,
                input.categoryId(),
                new ArrayList<>(),
                input.active(),
                input.featured(),
                now,
                now
        );

        return productService.save(product);
    }

    private String generateSlug(String name) {
        String slug = name.toLowerCase().trim();
        slug = slug.replace("ç", "c")
                .replace("ğ", "g")
                .replace("ı", "i")
                .replace("ö", "o")
                .replace("ş", "s")
                .replace("ü", "u");
        slug = slug.replaceAll("[^a-z0-9]", "-");
        slug = slug.replaceAll("-+", "-");
        slug = slug.replaceAll("^-|-$", "");
        return slug;
    }
}
