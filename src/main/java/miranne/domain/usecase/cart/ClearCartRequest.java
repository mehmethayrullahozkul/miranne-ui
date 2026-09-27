package miranne.domain.usecase.cart;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record ClearCartRequest(UUID userId) implements UseCase {
}
