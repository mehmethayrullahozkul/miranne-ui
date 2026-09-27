package miranne.infra.adapter.out.persistence.adapter;

import miranne.domain.model.cart.Cart;
import miranne.domain.model.cart.CartItem;
import miranne.domain.model.common.Currency;
import miranne.domain.model.common.Money;
import miranne.domain.port.out.CartPort;
import miranne.infra.adapter.out.persistence.entity.CartEntity;
import miranne.infra.adapter.out.persistence.entity.CartItemEntity;
import miranne.infra.adapter.out.persistence.entity.ProductEntity;
import miranne.infra.adapter.out.persistence.mapper.CartPersistenceMapper;
import miranne.infra.adapter.out.persistence.repository.CartJpaRepository;
import miranne.infra.adapter.out.persistence.repository.ProductJpaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
@Slf4j
public class CartPersistenceAdapter implements CartPort {

    private final CartJpaRepository cartJpaRepository;
    private final ProductJpaRepository productJpaRepository;
    private final CartPersistenceMapper cartPersistenceMapper;

    @Override
    public Cart save(Cart cart) {
        var entity = cartPersistenceMapper.toEntity(cart);
        var saved = cartJpaRepository.save(entity);
        return toDomain(saved);
    }

    @Override
    public Optional<Cart> findByUserId(UUID userId) {
        return cartJpaRepository.findByUserId(userId)
                .map(this::toDomain);
    }

    @Override
    public void deleteByUserId(UUID userId) {
        cartJpaRepository.deleteByUserId(userId);
    }

    private Cart toDomain(CartEntity entity) {
        List<UUID> productIds = entity.getItems().stream()
                .map(CartItemEntity::getProductId)
                .toList();

        Map<UUID, ProductEntity> productMap = productIds.isEmpty()
                ? Map.of()
                : productJpaRepository.findByIdIn(productIds).stream()
                        .collect(Collectors.toMap(ProductEntity::getId, Function.identity()));

        List<CartItem> cartItems = entity.getItems().stream()
                .map(itemEntity -> {
                    ProductEntity product = productMap.get(itemEntity.getProductId());
                    return new CartItem(
                            itemEntity.getProductId(),
                            product != null ? product.getName() : null,
                            product != null
                                    ? Money.of(product.getPriceAmount(), Currency.valueOf(product.getPriceCurrency()))
                                    : Money.zero(),
                            itemEntity.getQuantity()
                    );
                })
                .toList();

        return new Cart(
                entity.getId(),
                entity.getUserId(),
                cartItems,
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }
}
