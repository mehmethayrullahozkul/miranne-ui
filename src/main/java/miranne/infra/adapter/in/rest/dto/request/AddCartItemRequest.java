package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

@Schema(description = "Sepete ürün ekleme isteği")
public record AddCartItemRequest(
        @Schema(description = "Eklenecek ürün ID") @NotNull(message = "validation.notNull") UUID productId,
        @Schema(description = "Adet (en az 1)", example = "1", minimum = "1") @Min(value = 1, message = "validation.min") int quantity
) {
}
