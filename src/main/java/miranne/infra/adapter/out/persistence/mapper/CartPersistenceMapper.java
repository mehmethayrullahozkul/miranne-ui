package miranne.infra.adapter.out.persistence.mapper;

import miranne.domain.model.cart.Cart;
import miranne.domain.model.cart.CartItem;
import miranne.infra.adapter.out.persistence.entity.CartEntity;
import miranne.infra.adapter.out.persistence.entity.CartItemEntity;
import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CartPersistenceMapper {

    @Mapping(target = "items", source = "items")
    CartEntity toEntity(Cart cart);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "cart", ignore = true)
    CartItemEntity cartItemToEntity(CartItem cartItem);

    List<CartItemEntity> cartItemsToEntities(List<CartItem> items);

    @AfterMapping
    default void setCartReference(@MappingTarget CartEntity cartEntity) {
        if (cartEntity.getItems() != null) {
            cartEntity.getItems().forEach(item -> item.setCart(cartEntity));
        }
    }
}
