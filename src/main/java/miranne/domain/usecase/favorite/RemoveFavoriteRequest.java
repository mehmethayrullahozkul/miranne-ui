package miranne.domain.usecase.favorite;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record RemoveFavoriteRequest(UUID userId, UUID productId) implements UseCase {
}
