package miranne.domain.usecase.cart;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record AddCartItemRequest(UUID userId, UUID productId, int quantity) implements UseCase {
}
