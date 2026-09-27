package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.payment.Payment;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.UUID;

@Schema(description = "Ödeme bilgileri")
public record PaymentResponse(
        @Schema(description = "Ödeme ID") UUID id,
        @Schema(description = "Sipariş ID") UUID orderId,
        @Schema(description = "Ödeme tutarı") MoneyResponse amount,
        @Schema(description = "Ödeme durumu", example = "COMPLETED", allowableValues = {"PENDING", "COMPLETED", "FAILED", "REFUNDED"}) String status,
        @Schema(description = "Ödeme yöntemi", example = "CREDIT_CARD") String paymentMethod,
        @Schema(description = "Ödeme tarihi") Instant paidAt,
        @Schema(description = "Kayıt oluşturulma tarihi") Instant createdAt
) {

    public static PaymentResponse fromDomain(Payment payment) {
        return new PaymentResponse(
                payment.getId(),
                payment.getOrderId(),
                MoneyResponse.fromDomain(payment.getAmount()),
                payment.getStatus().name(),
                payment.getPaymentMethod(),
                payment.getPaidAt(),
                payment.getCreatedAt()
        );
    }
}
