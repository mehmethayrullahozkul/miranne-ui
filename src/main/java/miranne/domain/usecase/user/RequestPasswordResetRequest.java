package miranne.domain.usecase.user;

import miranne.domain.usecase.UseCase;

public record RequestPasswordResetRequest(String email) implements UseCase {
}
