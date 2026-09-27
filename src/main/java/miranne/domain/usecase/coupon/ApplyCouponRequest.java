package miranne.domain.usecase.coupon;

import miranne.domain.usecase.UseCase;

import miranne.domain.model.coupon.validation.CouponValidationContext;

public record ApplyCouponRequest(String code, CouponValidationContext context) implements UseCase {
}
