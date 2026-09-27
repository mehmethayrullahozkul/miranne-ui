package miranne.domain.model.coupon.validation;

import miranne.domain.model.common.Money;

import java.util.List;
import java.util.UUID;

public record CouponValidationContext(
        UUID userId,
        Money orderTotal,
        int productCount,
        List<UUID> categoryIds,
        boolean isFirstOrder
) {
}
