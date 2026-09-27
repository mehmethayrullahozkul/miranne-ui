package miranne.domain.usecase.order;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record GetOrderByIdRequest(UUID orderId) implements UseCase {
}
