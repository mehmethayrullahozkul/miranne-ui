package miranne.infra.adapter.cart;

import lombok.RequiredArgsConstructor;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.cart.Cart;
import miranne.domain.port.out.CartPort;
import miranne.domain.service.CartService;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CartServiceAdapter implements CartService {

    private final CartPort cartPort;

    @Override
    public Cart findByUserId(UUID userId) {
        return cartPort.findByUserId(userId)
                .orElseThrow(() -> new MiranneException(ErrorResponse.EMPTY_CART));
    }

    @Override
    public Cart getOrCreate(UUID userId) {
        return cartPort.findByUserId(userId)
                .orElseGet(() -> {
                    Instant now = Instant.now();
                    return new Cart(UUID.randomUUID(), userId, new ArrayList<>(), now, now);
                });
    }

    @Override
    public Cart save(Cart cart) {
        return cartPort.save(cart);
    }

    @Override
    public void deleteByUserId(UUID userId) {
        cartPort.deleteByUserId(userId);
    }
}
