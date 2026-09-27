package miranne.domain.usecase.user;

import miranne.domain.usecase.UseCase;

public record GetUserByEmailRequest(String email) implements UseCase {
}
