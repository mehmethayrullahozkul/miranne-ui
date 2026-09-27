package miranne.domain.usecase.order;

import miranne.domain.usecase.UseCase;

import miranne.domain.model.common.OrderStatus;

import java.util.UUID;

public record UpdateOrderStatusRequest(UUID orderId, OrderStatus newStatus, UUID adminId, String note) implements UseCase {
}
