package miranne.infra.adapter.category;

import lombok.RequiredArgsConstructor;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.category.Category;
import miranne.domain.port.out.CategoryPort;
import miranne.domain.service.CategoryService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CategoryServiceAdapter implements CategoryService {

    private final CategoryPort categoryPort;

    @Override
    public Category findById(UUID id) {
        return categoryPort.findById(id)
                .orElseThrow(() -> new MiranneException(ErrorResponse.CATEGORY_NOT_FOUND));
    }

    @Override
    public boolean existsBySlug(String slug) {
        return categoryPort.existsBySlug(slug);
    }

    @Override
    public boolean hasSubcategories(UUID id) {
        return categoryPort.hasSubcategories(id);
    }

    @Override
    public boolean hasProducts(UUID id) {
        return categoryPort.hasProducts(id);
    }

    @Override
    public List<Category> findMainCategories() {
        return categoryPort.findMainCategories();
    }

    @Override
    public List<Category> findByParentId(UUID parentId) {
        return categoryPort.findByParentId(parentId);
    }

    @Override
    public Category save(Category category) {
        return categoryPort.save(category);
    }

    @Override
    public void deleteById(UUID id) {
        categoryPort.deleteById(id);
    }
}
