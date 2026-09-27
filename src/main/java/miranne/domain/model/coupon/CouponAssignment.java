package miranne.domain.model.coupon;

import java.time.Instant;
import java.util.UUID;

public class CouponAssignment {

    private final UUID couponId;
    private final UUID userId;
    private final Instant assignedAt;
    private final UUID assignedBy;

    public CouponAssignment(UUID couponId, UUID userId, Instant assignedAt, UUID assignedBy) {
        this.couponId = couponId;
        this.userId = userId;
        this.assignedAt = assignedAt;
        this.assignedBy = assignedBy;
    }

    public UUID getCouponId() {
        return couponId;
    }

    public UUID getUserId() {
        return userId;
    }

    public Instant getAssignedAt() {
        return assignedAt;
    }

    public UUID getAssignedBy() {
        return assignedBy;
    }
}
