package miranne.infra.adapter.out.persistence.adapter;

import miranne.domain.model.category.Category;
import miranne.domain.port.out.CategoryPort;
import miranne.infra.adapter.out.persistence.mapper.CategoryPersistenceMapper;
import miranne.infra.adapter.out.persistence.repository.CategoryJpaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class CategoryPersistenceAdapter implements CategoryPort {

    private final CategoryJpaRepository categoryJpaRepository;
    private final CategoryPersistenceMapper categoryPersistenceMapper;

    @Override
    public Category save(Category category) {
        var entity = categoryPersistenceMapper.toEntity(category);
        var saved = categoryJpaRepository.save(entity);
        return categoryPersistenceMapper.toDomain(saved);
    }

    @Override
    public Optional<Category> findById(UUID id) {
        return categoryJpaRepository.findById(id)
                .map(categoryPersistenceMapper::toDomain);
    }

    @Override
    public Optional<Category> findBySlug(String slug) {
        return categoryJpaRepository.findBySlug(slug)
                .map(categoryPersistenceMapper::toDomain);
    }

    @Override
    public List<Category> findMainCategories() {
        return categoryPersistenceMapper.toDomainList(
                categoryJpaRepository.findByParentIdIsNullOrderByDisplayOrderAsc());
    }

    @Override
    public List<Category> findByParentId(UUID parentId) {
        return categoryPersistenceMapper.toDomainList(
                categoryJpaRepository.findByParentIdOrderByDisplayOrderAsc(parentId));
    }

    @Override
    public boolean hasProducts(UUID categoryId) {
        return categoryJpaRepository.hasProducts(categoryId);
    }

    @Override
    public boolean hasSubcategories(UUID categoryId) {
        return categoryJpaRepository.hasSubcategories(categoryId);
    }

    @Override
    public void deleteById(UUID id) {
        categoryJpaRepository.deleteById(id);
    }

    @Override
    public boolean existsBySlug(String slug) {
        return categoryJpaRepository.existsBySlug(slug);
    }
}
