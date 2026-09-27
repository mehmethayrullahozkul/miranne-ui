package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Şifre sıfırlama isteği")
public record PasswordResetRequest(
        @Schema(description = "E-posta ile gönderilen sıfırlama token'ı") @NotBlank(message = "validation.notBlank") String token,
        @Schema(description = "Yeni şifre (en az 8 karakter)", minLength = 8) @NotBlank(message = "validation.notBlank") @Size(min = 8, message = "validation.size") String newPassword
) {
}
