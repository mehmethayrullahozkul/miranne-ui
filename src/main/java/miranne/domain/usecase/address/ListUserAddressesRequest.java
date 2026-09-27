package miranne.domain.usecase.address;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record ListUserAddressesRequest(UUID userId) implements UseCase {
}
