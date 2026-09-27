package miranne.infra.adapter.out.persistence.adapter;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.favorite.Favorite;
import miranne.domain.port.out.FavoritePort;
import miranne.infra.adapter.out.persistence.entity.FavoriteEntity;
import miranne.infra.adapter.out.persistence.repository.FavoriteJpaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class FavoritePersistenceAdapter implements FavoritePort {

    private final FavoriteJpaRepository favoriteJpaRepository;

    @Override
    public Favorite save(Favorite favorite) {
        var entity = toEntity(favorite);
        var saved = favoriteJpaRepository.save(entity);
        return toDomain(saved);
    }

    @Override
    public void delete(UUID userId, UUID productId) {
        favoriteJpaRepository.deleteByUserIdAndProductId(userId, productId);
    }

    @Override
    public boolean exists(UUID userId, UUID productId) {
        return favoriteJpaRepository.existsByUserIdAndProductId(userId, productId);
    }

    @Override
    public PageResult<UUID> findProductIdsByUserId(UUID userId, int page, int size) {
        var pageResult = favoriteJpaRepository.findByUserId(userId, PageRequest.of(page, size));
        var productIds = pageResult.getContent().stream()
                .map(FavoriteEntity::getProductId)
                .toList();
        return new PageResult<>(
                productIds,
                pageResult.getNumber(),
                pageResult.getSize(),
                pageResult.getTotalElements(),
                pageResult.getTotalPages()
        );
    }

    private Favorite toDomain(FavoriteEntity entity) {
        return new Favorite(
                entity.getId(),
                entity.getUserId(),
                entity.getProductId(),
                entity.getAddedAt()
        );
    }

    private FavoriteEntity toEntity(Favorite domain) {
        return FavoriteEntity.builder()
                .id(domain.getId())
                .userId(domain.getUserId())
                .productId(domain.getProductId())
                .addedAt(domain.getAddedAt())
                .build();
    }
}
