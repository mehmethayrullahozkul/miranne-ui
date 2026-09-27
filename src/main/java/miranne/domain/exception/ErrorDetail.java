package miranne.domain.exception;

import io.swagger.v3.oas.annotations.media.Schema;

/** API yanıtlarında dönen hata detayı. */
@Schema(description = "Hata detayları")
public record ErrorDetail(
        @Schema(description = "Hata kodu (1000+ iş kuralı, 1080 validasyon, 1099 sistem hatası)", example = "1010") int code,
        @Schema(description = "Locale'e göre çevrilmiş hata mesajı", example = "Ürün bulunamadı") String message) {
}
