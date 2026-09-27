package miranne.domain.model.common;

import java.util.Set;

public enum OrderStatus {
    PENDING_PAYMENT,
    PAYMENT_RECEIVED,
    PREPARING,
    SHIPPED,
    DELIVERED,
    CANCELLED,
    REFUND_REQUESTED,
    REFUNDED;

    private static final java.util.Map<OrderStatus, Set<OrderStatus>> ALLOWED_TRANSITIONS = java.util.Map.of(
            PENDING_PAYMENT, Set.of(PAYMENT_RECEIVED, CANCELLED),
            PAYMENT_RECEIVED, Set.of(PREPARING, CANCELLED, REFUND_REQUESTED),
            PREPARING, Set.of(SHIPPED, CANCELLED, REFUND_REQUESTED),
            SHIPPED, Set.of(DELIVERED, REFUND_REQUESTED),
            DELIVERED, Set.of(REFUND_REQUESTED),
            REFUND_REQUESTED, Set.of(REFUNDED, PREPARING),
            REFUNDED, Set.of(),
            CANCELLED, Set.of()
    );

    public boolean canTransitionTo(OrderStatus target) {
        return ALLOWED_TRANSITIONS.getOrDefault(this, Set.of()).contains(target);
    }
}
