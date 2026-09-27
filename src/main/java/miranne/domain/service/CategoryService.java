package miranne.domain.service;

import miranne.domain.model.category.Category;

import java.util.List;
import java.util.UUID;

public interface CategoryService {
    Category findById(UUID id);
    boolean existsBySlug(String slug);
    boolean hasSubcategories(UUID id);
    boolean hasProducts(UUID id);
    List<Category> findMainCategories();
    List<Category> findByParentId(UUID parentId);
    Category save(Category category);
    void deleteById(UUID id);
}
