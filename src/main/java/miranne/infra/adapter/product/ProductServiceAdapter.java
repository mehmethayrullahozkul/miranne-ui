package miranne.infra.adapter.product;

import lombok.RequiredArgsConstructor;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.product.Product;
import miranne.domain.port.out.ProductPort;
import miranne.domain.service.ProductService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProductServiceAdapter implements ProductService {

    private final ProductPort productPort;

    @Override
    public Product findById(UUID id) {
        return productPort.findById(id)
                .orElseThrow(() -> new MiranneException(ErrorResponse.PRODUCT_NOT_FOUND));
    }

    @Override
    public Product findBySlug(String slug) {
        return productPort.findBySlug(slug)
                .orElseThrow(() -> new MiranneException(ErrorResponse.PRODUCT_NOT_FOUND));
    }

    @Override
    public boolean existsBySlug(String slug) {
        return productPort.existsBySlug(slug);
    }

    @Override
    public List<Product> findByIds(List<UUID> ids) {
        return productPort.findByIdIn(ids);
    }

    @Override
    public PageResult<Product> search(String keyword, UUID categoryId, int page, int size) {
        return productPort.search(keyword, categoryId, page, size);
    }

    @Override
    public Product save(Product product) {
        return productPort.save(product);
    }

    @Override
    public void deleteById(UUID id) {
        productPort.deleteById(id);
    }
}
