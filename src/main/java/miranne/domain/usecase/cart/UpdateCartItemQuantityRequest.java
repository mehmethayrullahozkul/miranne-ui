package miranne.domain.usecase.cart;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record UpdateCartItemQuantityRequest(UUID userId, UUID productId, int quantity) implements UseCase {
}
