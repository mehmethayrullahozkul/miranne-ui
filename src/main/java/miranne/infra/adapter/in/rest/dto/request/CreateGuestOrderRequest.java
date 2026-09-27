package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

@Schema(description = "Misafir sipariş oluşturma isteği. Kayıt gerektirmez, müşteri bilgileri ve ürün listesi gövdede gönderilir.")
public record CreateGuestOrderRequest(
        @Schema(description = "Müşteri adı", example = "Ayşe") @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String firstName,
        @Schema(description = "Müşteri soyadı", example = "Demir") @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String lastName,
        @Schema(description = "E-posta adresi", example = "ayse@example.com") @NotBlank(message = "validation.notBlank") String email,
        @Schema(description = "Telefon numarası", example = "+905551234567") @NotBlank(message = "validation.notBlank") String phone,
        @Schema(description = "Teslimat adresi") @NotNull(message = "validation.notNull") @Valid GuestCheckoutAddressRequest shippingAddress,
        @Schema(description = "Fatura adresi (boş bırakılırsa teslimat adresi kullanılır)") @Valid GuestCheckoutAddressRequest billingAddress,
        @Schema(description = "Sipariş kalemleri listesi") @NotEmpty(message = "validation.notEmpty") @Valid List<CreateOrderItemRequest> items,
        @Schema(description = "Kupon kodu", example = "ILKSIPARIS") @Size(max = 50, message = "validation.size") String couponCode,
        @Schema(description = "Hediye paketi", example = "false") boolean giftWrapping,
        @Schema(description = "Hediye notu") @Size(max = 500, message = "validation.size") String giftNote,
        @Schema(description = "Sipariş notu") @Size(max = 500, message = "validation.size") String notes
) {
}
