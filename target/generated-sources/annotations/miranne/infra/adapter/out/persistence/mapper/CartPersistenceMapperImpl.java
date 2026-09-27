package miranne.infra.adapter.out.persistence.mapper;

import java.util.ArrayList;
import java.util.List;
import javax.annotation.processing.Generated;
import miranne.domain.model.cart.Cart;
import miranne.domain.model.cart.CartItem;
import miranne.infra.adapter.out.persistence.entity.CartEntity;
import miranne.infra.adapter.out.persistence.entity.CartItemEntity;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-09-27T16:05:51+0300",
    comments = "version: 1.6.3, compiler: javac, environment: Java 25.0.1 (Oracle Corporation)"
)
@Component
public class CartPersistenceMapperImpl implements CartPersistenceMapper {

    @Override
    public CartEntity toEntity(Cart cart) {
        if ( cart == null ) {
            return null;
        }

        CartEntity.CartEntityBuilder cartEntity = CartEntity.builder();

        cartEntity.items( cartItemsToEntities( cart.getItems() ) );
        cartEntity.id( cart.getId() );
        cartEntity.userId( cart.getUserId() );
        cartEntity.createdAt( cart.getCreatedAt() );
        cartEntity.updatedAt( cart.getUpdatedAt() );

        CartEntity cartEntityResult = cartEntity.build();

        setCartReference( cartEntityResult );

        return cartEntityResult;
    }

    @Override
    public CartItemEntity cartItemToEntity(CartItem cartItem) {
        if ( cartItem == null ) {
            return null;
        }

        CartItemEntity.CartItemEntityBuilder cartItemEntity = CartItemEntity.builder();

        cartItemEntity.productId( cartItem.getProductId() );
        cartItemEntity.quantity( cartItem.getQuantity() );

        return cartItemEntity.build();
    }

    @Override
    public List<CartItemEntity> cartItemsToEntities(List<CartItem> items) {
        if ( items == null ) {
            return null;
        }

        List<CartItemEntity> list = new ArrayList<CartItemEntity>( items.size() );
        for ( CartItem cartItem : items ) {
            list.add( cartItemToEntity( cartItem ) );
        }

        return list;
    }
}
