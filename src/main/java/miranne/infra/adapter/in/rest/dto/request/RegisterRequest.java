package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Yeni kullanıcı kayıt isteği")
public record RegisterRequest(
        @Schema(description = "Kullanıcı adı", example = "Ahmet", maxLength = 100) @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String firstName,
        @Schema(description = "Kullanıcı soyadı", example = "Yılmaz", maxLength = 100) @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String lastName,
        @Schema(description = "E-posta adresi", example = "ahmet@example.com") @NotBlank(message = "validation.notBlank") @Email(message = "validation.email") String email,
        @Schema(description = "Telefon numarası", example = "+905551234567") @NotBlank(message = "validation.notBlank") String phone,
        @Schema(description = "Şifre (en az 8 karakter)", example = "Str0ngP@ss", minLength = 8, maxLength = 100) @NotBlank(message = "validation.notBlank") @Size(min = 8, max = 100, message = "validation.size") String password
) {
}
