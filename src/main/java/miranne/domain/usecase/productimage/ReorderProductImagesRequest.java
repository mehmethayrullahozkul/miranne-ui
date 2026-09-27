package miranne.domain.usecase.productimage;

import miranne.domain.usecase.UseCase;

import java.util.List;
import java.util.UUID;

public record ReorderProductImagesRequest(UUID productId, List<UUID> imageIds) implements UseCase {
}
