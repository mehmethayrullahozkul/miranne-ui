package miranne.domain.event;

import miranne.domain.model.common.OrderStatus;

import java.util.UUID;

public record OrderStatusChangedEvent(UUID orderId, OrderStatus fromStatus, OrderStatus toStatus) {
}
