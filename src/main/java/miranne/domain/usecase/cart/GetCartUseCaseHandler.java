package miranne.domain.usecase.cart;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.cart.Cart;
import miranne.domain.service.CartService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class GetCartUseCaseHandler extends UseCaseHandler<Cart, GetCartRequest> {

    private final CartService cartService;

    @Override
    @Transactional(readOnly = true)
    public Cart handle(GetCartRequest request) {
        validate(request);
        return execute(request);
    }

    @Override
    protected Cart execute(GetCartRequest request) {
        return cartService.getOrCreate(request.userId());
    }
}
