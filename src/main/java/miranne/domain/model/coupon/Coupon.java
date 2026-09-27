package miranne.domain.model.coupon;

import miranne.domain.model.common.CouponAssignmentType;
import miranne.domain.model.common.DiscountType;
import miranne.domain.model.common.Money;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

public class Coupon {

    private final UUID id;
    private final String code;
    private final String description;
    private final DiscountType discountType;
    private final BigDecimal discountValue;
    private final Money maxDiscountAmount;
    private final CouponAssignmentType assignmentType;
    private final List<CouponCondition> conditions;
    private final int maxTotalUsage;
    private int currentUsageCount;
    private final int maxUsagePerUser;
    private final Instant validFrom;
    private final Instant validUntil;
    private final boolean active;
    private final Instant createdAt;

    public Coupon(UUID id, String code, String description, DiscountType discountType,
                  BigDecimal discountValue, Money maxDiscountAmount,
                  CouponAssignmentType assignmentType, List<CouponCondition> conditions,
                  int maxTotalUsage, int currentUsageCount, int maxUsagePerUser,
                  Instant validFrom, Instant validUntil, boolean active, Instant createdAt) {
        this.id = id;
        this.code = code;
        this.description = description;
        this.discountType = discountType;
        this.discountValue = discountValue;
        this.maxDiscountAmount = maxDiscountAmount;
        this.assignmentType = assignmentType;
        this.conditions = conditions != null ? List.copyOf(conditions) : Collections.emptyList();
        this.maxTotalUsage = maxTotalUsage;
        this.currentUsageCount = currentUsageCount;
        this.maxUsagePerUser = maxUsagePerUser;
        this.validFrom = validFrom;
        this.validUntil = validUntil;
        this.active = active;
        this.createdAt = createdAt;
    }

    public boolean isExpired() {
        return validUntil != null && Instant.now().isAfter(validUntil);
    }

    public boolean isWithinValidPeriod() {
        Instant now = Instant.now();
        boolean afterStart = validFrom == null || !now.isBefore(validFrom);
        boolean beforeEnd = validUntil == null || !now.isAfter(validUntil);
        return afterStart && beforeEnd;
    }

    public boolean hasUsagesRemaining() {
        if (maxTotalUsage == 0) {
            return true;
        }
        return currentUsageCount < maxTotalUsage;
    }

    public void incrementUsage() {
        this.currentUsageCount++;
    }

    public UUID getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public String getDescription() {
        return description;
    }

    public DiscountType getDiscountType() {
        return discountType;
    }

    public BigDecimal getDiscountValue() {
        return discountValue;
    }

    public Money getMaxDiscountAmount() {
        return maxDiscountAmount;
    }

    public CouponAssignmentType getAssignmentType() {
        return assignmentType;
    }

    public List<CouponCondition> getConditions() {
        return conditions;
    }

    public int getMaxTotalUsage() {
        return maxTotalUsage;
    }

    public int getCurrentUsageCount() {
        return currentUsageCount;
    }

    public int getMaxUsagePerUser() {
        return maxUsagePerUser;
    }

    public Instant getValidFrom() {
        return validFrom;
    }

    public Instant getValidUntil() {
        return validUntil;
    }

    public boolean isActive() {
        return active;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
