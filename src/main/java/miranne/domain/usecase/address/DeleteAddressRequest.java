package miranne.domain.usecase.address;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record DeleteAddressRequest(UUID userId, UUID addressId) implements UseCase {
}
