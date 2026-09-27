package miranne.domain.model.coupon.validation.validators;

import miranne.domain.model.common.CouponConditionType;
import miranne.domain.model.coupon.CouponCondition;
import miranne.domain.model.coupon.validation.CouponConditionValidator;
import miranne.domain.model.coupon.validation.CouponValidationContext;
import miranne.domain.model.coupon.validation.CouponValidationResult;

public class MinProductCountValidator implements CouponConditionValidator {

    @Override
    public CouponConditionType supportedType() {
        return CouponConditionType.MIN_PRODUCT_COUNT;
    }

    @Override
    public CouponValidationResult validate(CouponCondition condition, CouponValidationContext context) {
        int minCount = Integer.parseInt(condition.getValue());
        if (context.productCount() < minCount) {
            return CouponValidationResult.failure(
                    "Minimum " + minCount + " products required, cart has " + context.productCount());
        }
        return CouponValidationResult.success(null);
    }
}
