package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.order.Order;
import miranne.domain.model.order.OrderStatusChange;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Schema(description = "Sipariş bilgileri")
public record OrderResponse(
        @Schema(description = "Sipariş ID") UUID id,
        @Schema(description = "Sipariş numarası", example = "ALM-20240615-A1B2C3") String orderNumber,
        @Schema(description = "Kullanıcı ID (misafir siparişlerde null olabilir)") UUID userId,
        @Schema(description = "Sipariş kalemleri") List<OrderItemResponse> items,
        @Schema(description = "Sipariş durumu", example = "PENDING_PAYMENT", allowableValues = {"PENDING_PAYMENT", "PAYMENT_RECEIVED", "PREPARING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUND_REQUESTED", "REFUNDED"}) String status,
        @Schema(description = "Teslimat adresi") AddressResponse shippingAddress,
        @Schema(description = "Fatura adresi") AddressResponse billingAddress,
        @Schema(description = "Ara toplam (indirim öncesi)") MoneyResponse subtotal,
        @Schema(description = "İndirim tutarı") MoneyResponse discountAmount,
        @Schema(description = "Kargo ücreti") MoneyResponse shippingCost,
        @Schema(description = "Genel toplam") MoneyResponse totalAmount,
        @Schema(description = "Kullanılan kupon kodu") String couponCode,
        @Schema(description = "Ödeme durumu", example = "PENDING", allowableValues = {"PENDING", "COMPLETED", "FAILED", "REFUNDED"}) String paymentStatus,
        @Schema(description = "Kargo takip bağlantısı") String cargoTrackingLink,
        @Schema(description = "Kargo firması") String cargoCompany,
        @Schema(description = "Hediye paketi var mı?") boolean giftWrapping,
        @Schema(description = "Hediye notu") String giftNote,
        @Schema(description = "Sipariş notu") String notes,
        @Schema(description = "Durum değişikliği geçmişi") List<StatusChangeResponse> statusHistory,
        @Schema(description = "Oluşturulma tarihi") Instant createdAt,
        @Schema(description = "Son güncelleme tarihi") Instant updatedAt
) {

    public static OrderResponse fromDomain(Order order) {
        return new OrderResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getUserId(),
                order.getItems().stream().map(OrderItemResponse::fromDomain).toList(),
                order.getStatus().name(),
                order.getShippingAddress() != null ? AddressResponse.fromDomain(order.getShippingAddress()) : null,
                order.getBillingAddress() != null ? AddressResponse.fromDomain(order.getBillingAddress()) : null,
                MoneyResponse.fromDomain(order.getSubtotal()),
                MoneyResponse.fromDomain(order.getDiscountAmount()),
                MoneyResponse.fromDomain(order.getShippingCost()),
                MoneyResponse.fromDomain(order.getTotalAmount()),
                order.getCouponCode(),
                order.getPaymentStatus() != null ? order.getPaymentStatus().name() : null,
                order.getCargoTrackingLink(),
                order.getCargoCompany(),
                order.isGiftWrapping(),
                order.getGiftNote(),
                order.getNotes(),
                order.getStatusHistory().stream().map(StatusChangeResponse::fromDomain).toList(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }

    @Schema(description = "Sipariş durum değişikliği kaydı")
    public record StatusChangeResponse(
            @Schema(description = "Önceki durum") String fromStatus,
            @Schema(description = "Yeni durum") String toStatus,
            @Schema(description = "Değişiklik zamanı") Instant changedAt,
            @Schema(description = "Değişikliği yapan admin ID") UUID changedBy,
            @Schema(description = "Değişiklik notu") String note
    ) {
        public static StatusChangeResponse fromDomain(OrderStatusChange change) {
            return new StatusChangeResponse(
                    change.getFromStatus().name(),
                    change.getToStatus().name(),
                    change.getChangedAt(),
                    change.getChangedBy(),
                    change.getNote()
            );
        }
    }
}
