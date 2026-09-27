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

public class UserSpecificValidator implements CouponConditionValidator {

    @Override
    public CouponConditionType supportedType() {
        return CouponConditionType.USER_SPECIFIC;
    }

    @Override
    public CouponValidationResult validate(CouponCondition condition, CouponValidationContext context) {
        if (context.userId() == null) {
            return CouponValidationResult.failure("This coupon requires user authentication");
        }

        Set<UUID> allowedUsers = Arrays.stream(condition.getValue().split(","))
                .map(String::trim)
                .map(UUID::fromString)
                .collect(Collectors.toSet());

        if (!allowedUsers.contains(context.userId())) {
            return CouponValidationResult.failure("This coupon is not assigned to your account");
        }
        return CouponValidationResult.success(null);
    }
}
