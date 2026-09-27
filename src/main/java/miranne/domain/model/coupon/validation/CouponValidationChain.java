package miranne.domain.model.coupon.validation;

import miranne.domain.model.common.CouponConditionType;
import miranne.domain.model.common.CouponAssignmentType;
import miranne.domain.model.common.DiscountType;
import miranne.domain.model.common.Money;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.model.coupon.CouponCondition;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

public class CouponValidationChain {

    private final Map<CouponConditionType, CouponConditionValidator> validators;

    public CouponValidationChain(List<CouponConditionValidator> validators) {
        this.validators = validators.stream()
                .collect(Collectors.toMap(
                        CouponConditionValidator::supportedType,
                        Function.identity()
                ));
    }

    public CouponValidationResult validate(Coupon coupon, CouponValidationContext context) {
        if (!coupon.isActive()) {
            return CouponValidationResult.failure("Coupon is not active");
        }

        if (!coupon.isWithinValidPeriod()) {
            return CouponValidationResult.failure("Coupon is not within valid date range");
        }

        if (!coupon.hasUsagesRemaining()) {
            return CouponValidationResult.failure("Coupon usage limit has been reached");
        }

        if (coupon.getAssignmentType() == CouponAssignmentType.SPECIFIC_USERS && context.userId() == null) {
            return CouponValidationResult.failure("This coupon is only available for specific users");
        }

        for (CouponCondition condition : coupon.getConditions()) {
            CouponConditionValidator validator = validators.get(condition.getType());
            if (validator == null) {
                return CouponValidationResult.failure("Unknown condition type: " + condition.getType());
            }
            CouponValidationResult result = validator.validate(condition, context);
            if (!result.valid()) {
                return result;
            }
        }

        Money discount = calculateDiscount(coupon, context.orderTotal());
        return CouponValidationResult.success(discount);
    }

    private Money calculateDiscount(Coupon coupon, Money orderTotal) {
        Money discount;
        if (coupon.getDiscountType() == DiscountType.PERCENTAGE) {
            discount = orderTotal.percentage(coupon.getDiscountValue());
            if (coupon.getMaxDiscountAmount() != null && discount.isGreaterThan(coupon.getMaxDiscountAmount())) {
                discount = coupon.getMaxDiscountAmount();
            }
        } else {
            discount = Money.of(coupon.getDiscountValue());
        }

        if (discount.isGreaterThan(orderTotal)) {
            discount = orderTotal;
        }

        return discount;
    }
}
