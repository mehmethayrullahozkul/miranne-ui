package miranne.domain.usecase.cart;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.cart.Cart;
import miranne.domain.service.CartService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class RemoveCartItemUseCaseHandler extends UseCaseHandler<Cart, RemoveCartItemRequest> {

    private final CartService cartService;

    @Override
    protected Cart execute(RemoveCartItemRequest request) {
        Cart cart = cartService.getOrCreate(request.userId());
        cart.removeItem(request.productId());
        return cartService.save(cart);
    }
}
