package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.cart.Cart;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;
import java.util.UUID;

@Schema(description = "Alışveriş sepeti bilgileri")
public record CartResponse(
        @Schema(description = "Sepet ID") UUID id,
        @Schema(description = "Sepetteki ürünler") List<CartItemResponse> items,
        @Schema(description = "Toplam tutar") MoneyResponse totalAmount,
        @Schema(description = "Toplam ürün çeşidi sayısı", example = "3") int itemCount
) {

    public static CartResponse fromDomain(Cart cart) {
        return new CartResponse(
                cart.getId(),
                cart.getItems().stream().map(CartItemResponse::fromDomain).toList(),
                MoneyResponse.fromDomain(cart.getTotalAmount()),
                cart.getItemCount()
        );
    }
}
