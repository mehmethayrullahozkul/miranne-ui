package miranne.domain.usecase.cart;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.cart.Cart;
import miranne.domain.model.cart.CartItem;
import miranne.domain.model.product.Product;
import miranne.domain.service.CartService;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AddCartItemUseCaseHandler extends UseCaseHandler<Cart, AddCartItemRequest> {

    private final CartService cartService;
    private final ProductService productService;

    @Override
    protected Cart execute(AddCartItemRequest request) {
        Product product = productService.findById(request.productId());

        if (!product.isInStock()) {
            throw new MiranneException(ErrorResponse.INSUFFICIENT_STOCK);
        }

        Cart cart = cartService.getOrCreate(request.userId());
        CartItem cartItem = new CartItem(request.productId(), product.getName(), product.getPrice(), request.quantity());
        cart.addItem(cartItem);

        return cartService.save(cart);
    }
}
