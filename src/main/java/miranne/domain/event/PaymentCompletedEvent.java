package miranne.domain.event;

import miranne.domain.model.common.Money;

import java.util.UUID;

public record PaymentCompletedEvent(UUID orderId, UUID paymentId, Money amount) {
}
