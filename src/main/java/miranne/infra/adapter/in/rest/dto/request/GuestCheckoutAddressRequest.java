package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Misafir checkout adres bilgileri")
public record GuestCheckoutAddressRequest(
        @Schema(description = "Adres başlığı", example = "Ev Adresi") @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String title,
        @Schema(description = "Alıcı tam adı", example = "Ayşe Demir") @NotBlank(message = "validation.notBlank") @Size(max = 200, message = "validation.size") String fullName,
        @Schema(description = "Alıcı telefon numarası", example = "+905551234567") @NotBlank(message = "validation.notBlank") @Size(max = 20, message = "validation.size") String phone,
        @Schema(description = "Şehir", example = "İstanbul") @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String city,
        @Schema(description = "İlçe", example = "Kadıköy") @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String district,
        @Schema(description = "Mahalle", example = "Caferağa") @Size(max = 100, message = "validation.size") String neighborhood,
        @Schema(description = "Açık adres", example = "Moda Cad. No:15/3") @NotBlank(message = "validation.notBlank") String addressLine,
        @Schema(description = "Posta kodu", example = "34710") @Size(max = 10, message = "validation.size") String postalCode
) {
}
