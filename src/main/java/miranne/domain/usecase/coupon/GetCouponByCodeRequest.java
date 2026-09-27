package miranne.domain.usecase.coupon;

import miranne.domain.usecase.UseCase;

public record GetCouponByCodeRequest(String code) implements UseCase {
}
