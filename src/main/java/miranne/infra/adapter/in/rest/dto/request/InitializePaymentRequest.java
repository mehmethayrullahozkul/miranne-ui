package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

@Schema(description = "Ödeme başlatma isteği. iyzico 3D Secure ile ödeme başlatır.")
public record InitializePaymentRequest(
        @Schema(description = "Ödeme yapılacak sipariş ID") @NotNull(message = "validation.notNull") UUID orderId,
        @Schema(description = "Kart sahibi adı-soyadı", example = "AHMET YILMAZ") @NotBlank(message = "validation.notBlank") @Size(max = 200, message = "validation.size") String cardHolderName,
        @Schema(description = "Kart numarası", example = "5528790000000008") @NotBlank(message = "validation.notBlank") @Size(max = 19, message = "validation.size") String cardNumber,
        @Schema(description = "Son kullanma ayı", example = "12") @NotBlank(message = "validation.notBlank") @Size(min = 2, max = 2, message = "validation.size") String expireMonth,
        @Schema(description = "Son kullanma yılı", example = "2030") @NotBlank(message = "validation.notBlank") @Size(min = 2, max = 4, message = "validation.size") String expireYear,
        @Schema(description = "Güvenlik kodu (CVV/CVC)", example = "123") @NotBlank(message = "validation.notBlank") @Size(min = 3, max = 4, message = "validation.size") String cvc
) {
}
