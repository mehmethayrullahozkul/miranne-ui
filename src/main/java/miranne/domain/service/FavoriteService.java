package miranne.domain.service;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.product.Product;

import java.util.UUID;

public interface FavoriteService {
    void add(UUID userId, UUID productId);
    void remove(UUID userId, UUID productId);
    boolean exists(UUID userId, UUID productId);
    PageResult<Product> findByUserId(UUID userId, int page, int size);
}
