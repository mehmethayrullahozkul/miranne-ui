package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.product.ProductImage;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(description = "Ürün görseli bilgileri")
public record ProductImageResponse(
        @Schema(description = "Görsel ID") UUID id,
        @Schema(description = "Görsel URL (MinIO)") String url,
        @Schema(description = "Alternatif metin (SEO)") String altText,
        @Schema(description = "Görüntülenme sırası", example = "1") int displayOrder,
        @Schema(description = "Ana görsel mi?", example = "true") boolean isPrimary
) {

    public static ProductImageResponse fromDomain(ProductImage image) {
        return new ProductImageResponse(
                image.getId(),
                image.getUrl(),
                image.getAltText(),
                image.getDisplayOrder(),
                image.isPrimary()
        );
    }
}
