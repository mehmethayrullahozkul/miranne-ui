package miranne.infra.adapter.out.persistence.adapter;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.product.Product;
import miranne.domain.port.out.ProductPort;
import miranne.infra.adapter.out.persistence.entity.ProductEntity;
import miranne.infra.adapter.out.persistence.mapper.ProductPersistenceMapper;
import miranne.infra.adapter.out.persistence.repository.ProductJpaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class ProductPersistenceAdapter implements ProductPort {

    private final ProductJpaRepository productJpaRepository;
    private final ProductPersistenceMapper productPersistenceMapper;

    @Override
    public Product save(Product product) {
        var entity = productPersistenceMapper.toEntity(product);
        var saved = productJpaRepository.save(entity);
        return productPersistenceMapper.toDomain(saved);
    }

    @Override
    public Optional<Product> findById(UUID id) {
        return productJpaRepository.findById(id)
                .map(productPersistenceMapper::toDomain);
    }

    @Override
    public Optional<Product> findBySlug(String slug) {
        return productJpaRepository.findBySlug(slug)
                .map(productPersistenceMapper::toDomain);
    }

    @Override
    public PageResult<Product> search(String keyword, UUID categoryId, int page, int size) {
        var pageable = PageRequest.of(page, size);
        Page<ProductEntity> result;

        if (keyword != null && !keyword.isBlank() && categoryId != null) {
            result = productJpaRepository.searchByKeywordAndCategory(keyword, categoryId, pageable);
        } else if (keyword != null && !keyword.isBlank()) {
            result = productJpaRepository.searchByKeyword(keyword, pageable);
        } else if (categoryId != null) {
            result = productJpaRepository.findByCategoryIdAndActiveTrue(categoryId, pageable);
        } else {
            result = productJpaRepository.findByActiveTrue(pageable);
        }

        return toPageResult(result);
    }

    @Override
    public void deleteById(UUID id) {
        productJpaRepository.deleteById(id);
    }

    @Override
    public List<Product> findByIdIn(List<UUID> ids) {
        return productPersistenceMapper.toDomainList(
                productJpaRepository.findByIdIn(ids));
    }

    @Override
    public boolean existsBySlug(String slug) {
        return productJpaRepository.existsBySlug(slug);
    }

    private PageResult<Product> toPageResult(Page<ProductEntity> page) {
        return new PageResult<>(
                productPersistenceMapper.toDomainList(page.getContent()),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages()
        );
    }
}
