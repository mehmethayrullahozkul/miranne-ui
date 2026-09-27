package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.user.User;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.UUID;

@Schema(description = "Kullanıcı bilgileri")
public record UserResponse(
        @Schema(description = "Kullanıcı ID") UUID id,
        @Schema(description = "E-posta adresi", example = "ahmet@example.com") String email,
        @Schema(description = "Ad", example = "Ahmet") String firstName,
        @Schema(description = "Soyad", example = "Yılmaz") String lastName,
        @Schema(description = "Telefon numarası", example = "+905551234567") String phone,
        @Schema(description = "Kullanıcı rolü", example = "CUSTOMER", allowableValues = {"CUSTOMER", "ADMIN"}) String role,
        @Schema(description = "Hesap aktif mi?", example = "true") boolean enabled,
        @Schema(description = "Kayıt tarihi") Instant createdAt
) {

    public static UserResponse fromDomain(User user) {
        return new UserResponse(
                user.getId(),
                user.getEmail().getValue(),
                user.getFirstName(),
                user.getLastName(),
                user.getPhone().getValue(),
                user.getRole().name(),
                user.isEnabled(),
                user.getCreatedAt()
        );
    }
}
