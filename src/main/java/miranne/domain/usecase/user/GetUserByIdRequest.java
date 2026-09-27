package miranne.domain.usecase.user;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record GetUserByIdRequest(UUID userId) implements UseCase {
}
