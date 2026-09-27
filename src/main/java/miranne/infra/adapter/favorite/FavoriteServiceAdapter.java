package miranne.infra.adapter.favorite;

import lombok.RequiredArgsConstructor;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.favorite.Favorite;
import miranne.domain.model.product.Product;
import miranne.domain.port.out.FavoritePort;
import miranne.domain.port.out.ProductPort;
import miranne.domain.service.FavoriteService;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FavoriteServiceAdapter implements FavoriteService {

    private final FavoritePort favoritePort;
    private final ProductPort productPort;

    @Override
    public void add(UUID userId, UUID productId) {
        Favorite favorite = new Favorite(UUID.randomUUID(), userId, productId, Instant.now());
        favoritePort.save(favorite);
    }

    @Override
    public void remove(UUID userId, UUID productId) {
        favoritePort.delete(userId, productId);
    }

    @Override
    public boolean exists(UUID userId, UUID productId) {
        return favoritePort.exists(userId, productId);
    }

    @Override
    public PageResult<Product> findByUserId(UUID userId, int page, int size) {
        PageResult<UUID> productIdPage = favoritePort.findProductIdsByUserId(userId, page, size);
        List<Product> products = productPort.findByIdIn(productIdPage.content());
        return new PageResult<>(products, productIdPage.page(), productIdPage.size(),
                productIdPage.totalElements(), productIdPage.totalPages());
    }
}
