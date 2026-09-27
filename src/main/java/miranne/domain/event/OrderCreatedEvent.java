package miranne.domain.event;

import miranne.domain.model.common.Money;

import java.util.UUID;

public record OrderCreatedEvent(UUID orderId, UUID userId, String orderNumber, Money totalAmount) {
}
