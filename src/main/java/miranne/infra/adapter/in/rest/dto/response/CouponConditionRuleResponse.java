package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.coupon.CouponCondition;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Kupon koşul kuralı bilgileri")
public record CouponConditionRuleResponse(
        @Schema(description = "Koşul tipi", example = "MIN_ORDER_AMOUNT", allowableValues = {"MIN_ORDER_AMOUNT", "MIN_PRODUCT_COUNT", "MAX_USAGE_PER_USER", "CATEGORY_SPECIFIC", "USER_SPECIFIC", "FIRST_ORDER_ONLY"}) String type,
        @Schema(description = "Koşul değeri", example = "500") String value
) {

    public static CouponConditionRuleResponse fromDomain(CouponCondition condition) {
        return new CouponConditionRuleResponse(
                condition.getType().name(),
                condition.getValue()
        );
    }
}
