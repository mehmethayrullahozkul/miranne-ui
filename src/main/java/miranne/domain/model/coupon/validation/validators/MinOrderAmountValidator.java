package miranne.domain.model.coupon.validation.validators;

import miranne.domain.model.common.CouponConditionType;
import miranne.domain.model.common.Money;
import miranne.domain.model.coupon.CouponCondition;
import miranne.domain.model.coupon.validation.CouponConditionValidator;
import miranne.domain.model.coupon.validation.CouponValidationContext;
import miranne.domain.model.coupon.validation.CouponValidationResult;

import java.math.BigDecimal;

public class MinOrderAmountValidator implements CouponConditionValidator {

    @Override
    public CouponConditionType supportedType() {
        return CouponConditionType.MIN_ORDER_AMOUNT;
    }

    @Override
    public CouponValidationResult validate(CouponCondition condition, CouponValidationContext context) {
        Money minAmount = Money.of(new BigDecimal(condition.getValue()));
        if (context.orderTotal().isLessThan(minAmount)) {
            return CouponValidationResult.failure(
                    "Minimum order amount is " + minAmount + ", current total is " + context.orderTotal());
        }
        return CouponValidationResult.success(null);
    }
}
