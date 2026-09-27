package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Profil güncelleme isteği")
public record UpdateProfileRequest(
        @Schema(description = "Ad", example = "Ahmet") @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String firstName,
        @Schema(description = "Soyad", example = "Yılmaz") @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String lastName,
        @Schema(description = "Telefon numarası", example = "+905551234567") @NotBlank(message = "validation.notBlank") String phone
) {
}
