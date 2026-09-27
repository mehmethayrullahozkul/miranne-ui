package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(description = "Adres oluşturma/güncelleme isteği")
public record SaveAddressRequest(
        @Schema(description = "Adres başlığı", example = "Ev Adresi") @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String title,
        @Schema(description = "Alıcı tam adı", example = "Ahmet Yılmaz") @NotBlank(message = "validation.notBlank") @Size(max = 200, message = "validation.size") String fullName,
        @Schema(description = "Alıcı telefon numarası", example = "+905551234567") @NotBlank(message = "validation.notBlank") @Size(max = 20, message = "validation.size") String phone,
        @Schema(description = "Şehir", example = "İstanbul") @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String city,
        @Schema(description = "İlçe", example = "Beşiktaş") @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String district,
        @Schema(description = "Mahalle", example = "Levent") @Size(max = 100, message = "validation.size") String neighborhood,
        @Schema(description = "Açık adres", example = "Büyükdere Cad. No:185 K:3") @NotBlank(message = "validation.notBlank") String addressLine,
        @Schema(description = "Posta kodu", example = "34394") @Size(max = 10, message = "validation.size") String postalCode,
        @Schema(description = "Varsayılan adres olarak ayarla", example = "true") @NotNull(message = "validation.notNull") Boolean isDefault
) {
}
