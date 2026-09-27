package miranne.domain.port.out;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.favorite.Favorite;

import java.util.UUID;

/** Favori ürün verilerinin kalıcı depolanması için çıkış portu. */
public interface FavoritePort {

    /** Favori kaydını oluşturur. */
    Favorite save(Favorite favorite);

    /** Favori kaydını siler. */
    void delete(UUID userId, UUID productId);

    /** Ürünün kullanıcının favorilerinde olup olmadığını kontrol eder. */
    boolean exists(UUID userId, UUID productId);

    /** Kullanıcının favori ürün ID'lerini sayfalı olarak listeler. */
    PageResult<UUID> findProductIdsByUserId(UUID userId, int page, int size);
}
