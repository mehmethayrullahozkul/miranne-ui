package miranne.domain.usecase.coupon;

import miranne.domain.usecase.UseCase;

import miranne.domain.model.common.CouponAssignmentType;
import miranne.domain.model.common.DiscountType;
import miranne.domain.model.common.Money;
import miranne.domain.model.coupon.CouponCondition;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record CreateCouponRequest(
        String code,
        String description,
        DiscountType discountType,
        BigDecimal discountValue,
        Money maxDiscountAmount,
        Instant validFrom,
        Instant validUntil,
        int maxUsage,
        int maxUsagePerUser,
        List<CouponCondition> conditions,
        CouponAssignmentType assignmentType) implements UseCase {
}
