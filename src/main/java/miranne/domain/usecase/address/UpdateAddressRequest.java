package miranne.domain.usecase.address;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record UpdateAddressRequest(
        UUID userId,
        UUID addressId,
        String title,
        String fullName,
        String phone,
        String city,
        String district,
        String neighborhood,
        String addressLine,
        String postalCode,
        boolean isDefault) implements UseCase {
}
