package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

@Schema(description = "Üye sipariş oluşturma isteği. Sepetteki ürünlerden sipariş oluşturulur.")
public record CreateOrderRequest(
        @Schema(description = "Teslimat adresi ID") @NotNull(message = "validation.notNull") UUID shippingAddressId,
        @Schema(description = "Fatura adresi ID") @NotNull(message = "validation.notNull") UUID billingAddressId,
        @Schema(description = "İndirim kupon kodu (opsiyonel)", example = "HOSGELDIN10") @Size(max = 50, message = "validation.size") String couponCode,
        @Schema(description = "Hediye paketi istensin mi?", example = "false") boolean giftWrapping,
        @Schema(description = "Hediye notu") @Size(max = 500, message = "validation.size") String giftNote,
        @Schema(description = "Sipariş notu") @Size(max = 500, message = "validation.size") String notes
) {
}
