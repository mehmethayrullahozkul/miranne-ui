package miranne.domain.service;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.product.Product;

import java.util.List;
import java.util.UUID;

public interface ProductService {
    Product findById(UUID id);
    Product findBySlug(String slug);
    boolean existsBySlug(String slug);
    List<Product> findByIds(List<UUID> ids);
    PageResult<Product> search(String keyword, UUID categoryId, int page, int size);
    Product save(Product product);
    void deleteById(UUID id);
}
