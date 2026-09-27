package miranne.domain.model.favorite;

import java.time.Instant;
import java.util.UUID;

public class Favorite {

    private final UUID id;
    private final UUID userId;
    private final UUID productId;
    private final Instant addedAt;

    public Favorite(UUID id, UUID userId, UUID productId, Instant addedAt) {
        this.id = id;
        this.userId = userId;
        this.productId = productId;
        this.addedAt = addedAt;
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public UUID getProductId() {
        return productId;
    }

    public Instant getAddedAt() {
        return addedAt;
    }
}
