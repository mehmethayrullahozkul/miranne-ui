package miranne.domain.usecase.user;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record UpdateUserProfileRequest(UUID userId, String firstName, String lastName, String phone) implements UseCase {
}
