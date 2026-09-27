package miranne.domain.usecase.order;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record ListUserOrdersRequest(UUID userId, int page, int size) implements UseCase {
}
