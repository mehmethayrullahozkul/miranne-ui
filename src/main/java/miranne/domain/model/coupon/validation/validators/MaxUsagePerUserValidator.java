package miranne.domain.model.coupon.validation.validators;

import miranne.domain.model.common.CouponConditionType;
import miranne.domain.model.coupon.CouponCondition;
import miranne.domain.model.coupon.validation.CouponConditionValidator;
import miranne.domain.model.coupon.validation.CouponValidationContext;
import miranne.domain.model.coupon.validation.CouponValidationResult;

public class MaxUsagePerUserValidator implements CouponConditionValidator {

    @Override
    public CouponConditionType supportedType() {
        return CouponConditionType.MAX_USAGE_PER_USER;
    }

    @Override
    public CouponValidationResult validate(CouponCondition condition, CouponValidationContext context) {
        int maxUsage = Integer.parseInt(condition.getValue());
        // Actual usage count check is done by the UseCase layer via CouponPort.countUsageByUser
        // This validator only checks if the condition value is properly configured
        if (maxUsage <= 0) {
            return CouponValidationResult.failure("Invalid max usage per user configuration");
        }
        return CouponValidationResult.success(null);
    }
}
