package miranne.domain.usecase.user;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record ChangePasswordRequest(UUID userId, String currentPassword, String newPassword) implements UseCase {
}
