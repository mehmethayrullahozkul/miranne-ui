package miranne.domain.usecase.cart;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record GetCartRequest(UUID userId) implements UseCase {
}
