package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Schema(description = "Kupon doğrulama isteği. Sipariş bağlamı ile kuponun geçerliliğini kontrol eder.")
public record ValidateCouponRequest(
        @Schema(description = "Kupon kodu", example = "YAZ2024") @NotBlank(message = "validation.notBlank") @Size(max = 50, message = "validation.size") String code,
        @Schema(description = "Sipariş toplam tutarı", example = "1500.00") @NotNull(message = "validation.notNull") BigDecimal orderTotal,
        @Schema(description = "Sepetteki toplam ürün sayısı", example = "3") int productCount,
        @Schema(description = "Sepetteki ürünlerin kategori ID listesi") List<UUID> categoryIds
) {
}
