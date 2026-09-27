package miranne.domain.usecase.coupon;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record RevokeCouponRequest(UUID couponId, UUID userId) implements UseCase {
}
