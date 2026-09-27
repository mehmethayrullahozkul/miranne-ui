package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.order.OrderItem;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(description = "Sipariş kalemi bilgileri")
public record OrderItemResponse(
        @Schema(description = "Ürün ID") UUID productId,
        @Schema(description = "Ürün adı", example = "Samsung Galaxy S24 Ultra") String productName,
        @Schema(description = "Birim fiyat") MoneyResponse unitPrice,
        @Schema(description = "Adet", example = "2") int quantity,
        @Schema(description = "Kalem toplam tutarı") MoneyResponse subtotal
) {

    public static OrderItemResponse fromDomain(OrderItem item) {
        return new OrderItemResponse(
                item.getProductId(),
                item.getProductName(),
                MoneyResponse.fromDomain(item.getUnitPrice()),
                item.getQuantity(),
                MoneyResponse.fromDomain(item.getSubtotal())
        );
    }
}
