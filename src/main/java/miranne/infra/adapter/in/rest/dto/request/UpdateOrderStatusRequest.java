package miranne.infra.adapter.in.rest.dto.request;

import miranne.domain.model.common.OrderStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(description = "Sipariş durumu güncelleme isteği")
public record UpdateOrderStatusRequest(
        @Schema(description = "Yeni sipariş durumu: PENDING_PAYMENT, PAYMENT_RECEIVED, PREPARING, SHIPPED, DELIVERED, CANCELLED, REFUND_REQUESTED, REFUNDED") @NotNull(message = "validation.notNull") OrderStatus status,
        @Schema(description = "Durum değişikliği notu", example = "Müşteri isteği ile iptal edildi") @Size(max = 500, message = "validation.size") String note
) {
}
