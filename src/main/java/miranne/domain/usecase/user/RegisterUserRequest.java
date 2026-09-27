package miranne.domain.usecase.user;

import miranne.domain.usecase.UseCase;

public record RegisterUserRequest(
        String firstName,
        String lastName,
        String email,
        String phone,
        String password) implements UseCase {
}
