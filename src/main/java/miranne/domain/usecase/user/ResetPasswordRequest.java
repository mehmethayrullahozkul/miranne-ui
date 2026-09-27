package miranne.domain.usecase.user;

import miranne.domain.usecase.UseCase;

public record ResetPasswordRequest(String token, String newPassword) implements UseCase {
}
