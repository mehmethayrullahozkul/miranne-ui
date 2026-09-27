package miranne.domain.usecase.productimage;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record DeleteProductImageRequest(UUID productId, UUID imageId) implements UseCase {
}
