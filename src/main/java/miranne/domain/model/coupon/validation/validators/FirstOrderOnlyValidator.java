package miranne.domain.model.coupon.validation.validators;

import miranne.domain.model.common.CouponConditionType;
import miranne.domain.model.coupon.CouponCondition;
import miranne.domain.model.coupon.validation.CouponConditionValidator;
import miranne.domain.model.coupon.validation.CouponValidationContext;
import miranne.domain.model.coupon.validation.CouponValidationResult;

public class FirstOrderOnlyValidator implements CouponConditionValidator {

    @Override
    public CouponConditionType supportedType() {
        return CouponConditionType.FIRST_ORDER_ONLY;
    }

    @Override
    public CouponValidationResult validate(CouponCondition condition, CouponValidationContext context) {
        if (!context.isFirstOrder()) {
            return CouponValidationResult.failure("This coupon is only valid for first orders");
        }
        return CouponValidationResult.success(null);
    }
}
