package miranne.domain.port.out;

import miranne.domain.model.cart.Cart;

import java.util.Optional;
import java.util.UUID;

/** Alışveriş sepeti verilerinin kalıcı depolanması için çıkış portu. */
public interface CartPort {

    /** Sepeti kaydeder veya günceller. */
    Cart save(Cart cart);

    /** Kullanıcının sepetini getirir. */
    Optional<Cart> findByUserId(UUID userId);

    /** Kullanıcının sepetini kalıcı olarak siler. */
    void deleteByUserId(UUID userId);
}
