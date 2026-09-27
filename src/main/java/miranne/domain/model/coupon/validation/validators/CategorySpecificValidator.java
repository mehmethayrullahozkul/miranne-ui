package miranne.domain.model.coupon.validation.validators;

import miranne.domain.model.common.CouponConditionType;
import miranne.domain.model.coupon.CouponCondition;
import miranne.domain.model.coupon.validation.CouponConditionValidator;
import miranne.domain.model.coupon.validation.CouponValidationContext;
import miranne.domain.model.coupon.validation.CouponValidationResult;

import java.util.Arrays;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

public class CategorySpecificValidator implements CouponConditionValidator {

    @Override
    public CouponConditionType supportedType() {
        return CouponConditionType.CATEGORY_SPECIFIC;
    }

    @Override
    public CouponValidationResult validate(CouponCondition condition, CouponValidationContext context) {
        Set<UUID> allowedCategories = Arrays.stream(condition.getValue().split(","))
                .map(String::trim)
                .map(UUID::fromString)
                .collect(Collectors.toSet());

        boolean hasMatchingCategory = context.categoryIds().stream()
                .anyMatch(allowedCategories::contains);

        if (!hasMatchingCategory) {
            return CouponValidationResult.failure("Coupon is not valid for the categories in your cart");
        }
        return CouponValidationResult.success(null);
    }
}
