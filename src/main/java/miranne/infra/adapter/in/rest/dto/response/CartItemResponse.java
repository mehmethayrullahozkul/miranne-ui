package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.cart.CartItem;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(description = "Sepet ürünü bilgileri")
public record CartItemResponse(
        @Schema(description = "Ürün ID") UUID productId,
        @Schema(description = "Ürün adı") String productName,
        @Schema(description = "Birim fiyat") MoneyResponse unitPrice,
        @Schema(description = "Adet", example = "2") int quantity,
        @Schema(description = "Kalem toplam tutarı") MoneyResponse subtotal
) {

    public static CartItemResponse fromDomain(CartItem item) {
        return new CartItemResponse(
                item.getProductId(),
                item.getProductName(),
                MoneyResponse.fromDomain(item.getUnitPrice()),
                item.getQuantity(),
                MoneyResponse.fromDomain(item.getSubtotal())
        );
    }
}
