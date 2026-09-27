package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Şifre değiştirme isteği")
public record ChangePasswordRequest(
        @Schema(description = "Mevcut şifre") @NotBlank(message = "validation.notBlank") String currentPassword,
        @Schema(description = "Yeni şifre (en az 8 karakter)", minLength = 8) @NotBlank(message = "validation.notBlank") @Size(min = 8, message = "validation.size") String newPassword
) {
}
