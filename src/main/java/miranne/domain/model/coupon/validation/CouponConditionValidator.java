package miranne.domain.model.coupon.validation;

import miranne.domain.model.common.CouponConditionType;
import miranne.domain.model.coupon.CouponCondition;

public interface CouponConditionValidator {

    CouponConditionType supportedType();

    CouponValidationResult validate(CouponCondition condition, CouponValidationContext context);
}
