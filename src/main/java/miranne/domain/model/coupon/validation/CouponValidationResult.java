package miranne.domain.model.coupon.validation;

import miranne.domain.model.common.Money;

public record CouponValidationResult(
        boolean valid,
        String failureReason,
        Money discountAmount
) {

    public static CouponValidationResult success(Money discount) {
        return new CouponValidationResult(true, null, discount);
    }

    public static CouponValidationResult failure(String reason) {
        return new CouponValidationResult(false, reason, null);
    }
}
