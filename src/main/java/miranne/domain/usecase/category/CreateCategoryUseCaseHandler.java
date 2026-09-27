package miranne.domain.usecase.category;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.category.Category;
import miranne.domain.service.CategoryService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class CreateCategoryUseCaseHandler extends UseCaseHandler<Category, CreateCategoryRequest> {

    private final CategoryService categoryService;

    @Override
    protected Category execute(CreateCategoryRequest input) {
        if (input.parentId() != null) {
            Category parent = categoryService.findById(input.parentId());
            if (parent.getParentId() != null) {
                throw new MiranneException(ErrorResponse.INVALID_CATEGORY_DEPTH);
            }
        }

        String slug = generateSlug(input.name());
        if (categoryService.existsBySlug(slug)) {
            slug = slug + "-" + UUID.randomUUID().toString().substring(0, 8);
        }

        Instant now = Instant.now();

        Category category = new Category(
                UUID.randomUUID(),
                input.name(),
                slug,
                input.parentId(),
                input.imageUrl(),
                input.displayOrder(),
                true,
                now,
                now
        );

        return categoryService.save(category);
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
