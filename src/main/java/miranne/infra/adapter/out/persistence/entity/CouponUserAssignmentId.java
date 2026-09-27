package miranne.infra.adapter.out.persistence.entity;

import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

public class CouponUserAssignmentId implements Serializable {

    private UUID couponId;
    private UUID userId;

    public CouponUserAssignmentId() {
    }

    public CouponUserAssignmentId(UUID couponId, UUID userId) {
        this.couponId = couponId;
        this.userId = userId;
    }

    public UUID getCouponId() {
        return couponId;
    }

    public void setCouponId(UUID couponId) {
        this.couponId = couponId;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        CouponUserAssignmentId that = (CouponUserAssignmentId) o;
        return Objects.equals(couponId, that.couponId) && Objects.equals(userId, that.userId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(couponId, userId);
    }
}
