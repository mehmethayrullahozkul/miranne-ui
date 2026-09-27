package miranne.domain.model.coupon;

import miranne.domain.model.common.CouponConditionType;

public final class CouponCondition {

    private final CouponConditionType type;
    private final String value;

    public CouponCondition(CouponConditionType type, String value) {
        this.type = type;
        this.value = value;
    }

    public CouponConditionType getType() {
        return type;
    }

    public String getValue() {
        return value;
    }
}
