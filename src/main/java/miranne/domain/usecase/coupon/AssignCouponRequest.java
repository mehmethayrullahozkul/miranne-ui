package miranne.domain.usecase.coupon;

import miranne.domain.usecase.UseCase;

import java.util.List;
import java.util.UUID;

public record AssignCouponRequest(UUID couponId, List<UUID> userIds, UUID assignedBy) implements UseCase {
}
