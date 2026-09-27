package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;

@Schema(description = "Sepet ürün miktarı güncelleme isteği")
public record UpdateCartItemRequest(
        @Schema(description = "Yeni adet (en az 1)", example = "3", minimum = "1") @Min(value = 1, message = "validation.min") int quantity
) {
}
