package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;
import java.util.UUID;

@Schema(description = "Ürün görseli sıralama isteği")
public record ProductImageReorderRequest(
        @Schema(description = "Yeni sıraya göre görsel ID listesi") @NotEmpty(message = "validation.notEmpty") List<UUID> imageIds
) {
}
