package miranne.domain.usecase.coupon;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record ListCouponAssignmentsRequest(UUID couponId) implements UseCase {
}
