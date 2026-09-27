package miranne.domain.usecase.favorite;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record AddFavoriteRequest(UUID userId, UUID productId) implements UseCase {
}
