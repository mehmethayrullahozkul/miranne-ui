package miranne.infra.adapter.in.rest.dto.request;

import miranne.domain.model.common.StockStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

@Schema(description = "Stok güncelleme isteği")
public record UpdateStockRequest(
        @Schema(description = "Yeni stok miktarı", example = "150", minimum = "0") @Min(value = 0, message = "validation.min") int quantity,
        @Schema(description = "Stok durumu: IN_STOCK, LOW_STOCK, OUT_OF_STOCK, PRE_ORDER") @NotNull(message = "validation.notNull") StockStatus status
) {
}
