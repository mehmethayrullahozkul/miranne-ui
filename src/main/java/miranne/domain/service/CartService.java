package miranne.domain.service;

import miranne.domain.model.cart.Cart;

import java.util.UUID;

public interface CartService {
    Cart findByUserId(UUID userId);
    Cart getOrCreate(UUID userId);
    Cart save(Cart cart);
    void deleteByUserId(UUID userId);
}
