package miranne.domain.usecase.product;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record DeleteProductRequest(UUID productId) implements UseCase {
}
