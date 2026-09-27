package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

@Schema(description = "Yeni ürün oluşturma isteği")
public record CreateProductRequest(
        @Schema(description = "Ürün adı", example = "Samsung Galaxy S24 Ultra") @NotBlank(message = "validation.notBlank") @Size(max = 255, message = "validation.size") String name,
        @Schema(description = "Ürün açıklaması", example = "256GB, Titanium Black") @Size(max = 5000, message = "validation.size") String description,
        @Schema(description = "Stok takip kodu (benzersiz)", example = "SGS24U-256-BLK") @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String sku,
        @Schema(description = "Birim fiyat (TRY)", example = "64999.99") @NotNull(message = "validation.notNull") @DecimalMin(value = "0.01", message = "validation.decimalMin") BigDecimal price,
        @Schema(description = "İndirim yüzdesi (0-100)", example = "10") @DecimalMin(value = "0", message = "validation.decimalMin") BigDecimal discountPercentage,
        @Schema(description = "Kategori ID") @NotNull(message = "validation.notNull") UUID categoryId,
        @Schema(description = "Ürün aktif mi?", example = "true") boolean active,
        @Schema(description = "Öne çıkan ürün mü?", example = "false") boolean featured
) {
}
