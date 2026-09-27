package miranne.domain.usecase.category;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.category.Category;
import miranne.domain.service.CategoryService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class UpdateCategoryUseCaseHandler extends UseCaseHandler<Category, UpdateCategoryRequest> {

    private final CategoryService categoryService;

    @Override
    protected Category execute(UpdateCategoryRequest input) {
        Category existing = categoryService.findById(input.id());

        String slug = generateSlug(input.name());
        if (!slug.equals(existing.getSlug()) && categoryService.existsBySlug(slug)) {
            slug = slug + "-" + UUID.randomUUID().toString().substring(0, 8);
        }

        Category updatedCategory = new Category(
                existing.getId(),
                input.name(),
                slug,
                existing.getParentId(),
                input.imageUrl(),
                input.displayOrder(),
                input.active(),
                existing.getCreatedAt(),
                Instant.now()
        );

        return categoryService.save(updatedCategory);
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
