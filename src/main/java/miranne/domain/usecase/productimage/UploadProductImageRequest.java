package miranne.domain.usecase.productimage;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record UploadProductImageRequest(UUID productId, byte[] content, String contentType, String altText) implements UseCase {
}
