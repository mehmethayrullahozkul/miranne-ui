package miranne.domain.usecase.cart;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record RemoveCartItemRequest(UUID userId, UUID productId) implements UseCase {
}
