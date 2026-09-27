package miranne.domain.usecase.product;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.product.Product;
import miranne.domain.service.CategoryService;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class UpdateProductUseCaseHandler extends UseCaseHandler<Product, UpdateProductRequest> {

    private final ProductService productService;
    private final CategoryService categoryService;

    @Override
    protected Product execute(UpdateProductRequest input) {
        Product existing = productService.findById(input.id());

        categoryService.findById(input.categoryId());

        String slug = generateSlug(input.name());
        if (!slug.equals(existing.getSlug()) && productService.existsBySlug(slug)) {
            slug = slug + "-" + UUID.randomUUID().toString().substring(0, 8);
        }

        Product updatedProduct = new Product(
                existing.getId(),
                input.name(),
                slug,
                input.description(),
                input.sku(),
                input.price(),
                input.discountPercentage(),
                existing.getStockStatus(),
                existing.getStockQuantity(),
                input.categoryId(),
                existing.getImages(),
                input.active(),
                input.featured(),
                existing.getCreatedAt(),
                Instant.now()
        );

        return productService.save(updatedProduct);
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
