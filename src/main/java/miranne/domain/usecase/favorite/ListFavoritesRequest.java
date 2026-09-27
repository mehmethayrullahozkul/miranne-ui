package miranne.domain.usecase.favorite;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record ListFavoritesRequest(UUID userId, int page, int size) implements UseCase {
}
