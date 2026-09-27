package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.user.Address;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

@Schema(description = "Adres bilgileri")
public record AddressResponse(
        @Schema(description = "Adres ID") UUID id,
        @Schema(description = "Adres başlığı", example = "Ev Adresi") String title,
        @Schema(description = "Alıcı tam adı", example = "Ahmet Yılmaz") String fullName,
        @Schema(description = "Telefon numarası", example = "+905551234567") String phone,
        @Schema(description = "Şehir", example = "İstanbul") String city,
        @Schema(description = "İlçe", example = "Beşiktaş") String district,
        @Schema(description = "Mahalle", example = "Levent") String neighborhood,
        @Schema(description = "Açık adres") String addressLine,
        @Schema(description = "Posta kodu", example = "34394") String postalCode,
        @Schema(description = "Varsayılan adres mi?") boolean isDefault
) {

    public static AddressResponse fromDomain(Address address) {
        return new AddressResponse(
                address.getId(),
                address.getTitle(),
                address.getFullName(),
                address.getPhone(),
                address.getCity(),
                address.getDistrict(),
                address.getNeighborhood(),
                address.getAddressLine(),
                address.getPostalCode(),
                address.isDefault()
        );
    }
}
