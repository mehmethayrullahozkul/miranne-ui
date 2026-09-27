package miranne.domain.model.order;

import miranne.domain.model.common.OrderStatus;

import java.time.Instant;
import java.util.UUID;

public final class OrderStatusChange {

    private final OrderStatus fromStatus;
    private final OrderStatus toStatus;
    private final Instant changedAt;
    private final UUID changedBy;
    private final String note;

    public OrderStatusChange(OrderStatus fromStatus, OrderStatus toStatus,
                             Instant changedAt, UUID changedBy, String note) {
        this.fromStatus = fromStatus;
        this.toStatus = toStatus;
        this.changedAt = changedAt;
        this.changedBy = changedBy;
        this.note = note;
    }

    public OrderStatus getFromStatus() {
        return fromStatus;
    }

    public OrderStatus getToStatus() {
        return toStatus;
    }

    public Instant getChangedAt() {
        return changedAt;
    }

    public UUID getChangedBy() {
        return changedBy;
    }

    public String getNote() {
        return note;
    }
}
