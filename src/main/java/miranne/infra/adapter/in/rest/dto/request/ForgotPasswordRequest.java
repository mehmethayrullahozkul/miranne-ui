package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "Şifre sıfırlama talebi")
public record ForgotPasswordRequest(
        @Schema(description = "Kayıtlı e-posta adresi", example = "ahmet@example.com") @NotBlank(message = "validation.notBlank") @Email(message = "validation.email") String email
) {
}
