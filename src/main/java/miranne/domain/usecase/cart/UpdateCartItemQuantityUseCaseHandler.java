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
public class UpdateCartItemQuantityUseCaseHandler extends UseCaseHandler<Cart, UpdateCartItemQuantityRequest> {

    private final CartService cartService;

    @Override
    protected Cart execute(UpdateCartItemQuantityRequest request) {
        Cart cart = cartService.findByUserId(request.userId());
        cart.updateQuantity(request.productId(), request.quantity());
        return cartService.save(cart);
    }
}
