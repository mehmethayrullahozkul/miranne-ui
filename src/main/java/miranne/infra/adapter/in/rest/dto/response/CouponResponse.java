package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.coupon.Coupon;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Schema(description = "Kupon bilgileri")
public record CouponResponse(
        @Schema(description = "Kupon ID") UUID id,
        @Schema(description = "Kupon kodu", example = "YAZ2024") String code,
        @Schema(description = "Kupon açıklaması") String description,
        @Schema(description = "İndirim tipi", example = "PERCENTAGE", allowableValues = {"PERCENTAGE", "FIXED_AMOUNT"}) String discountType,
        @Schema(description = "İndirim değeri", example = "10") BigDecimal discountValue,
        @Schema(description = "Maksimum indirim tutarı (yüzdelik indirimlerde)") MoneyResponse maxDiscountAmount,
        @Schema(description = "Atama tipi", example = "ALL_USERS", allowableValues = {"ALL_USERS", "SPECIFIC_USERS"}) String assignmentType,
        @Schema(description = "Kupon koşulları") List<CouponConditionRuleResponse> conditions,
        @Schema(description = "Toplam kullanım limiti", example = "1000") int maxTotalUsage,
        @Schema(description = "Mevcut kullanım sayısı", example = "42") int currentUsageCount,
        @Schema(description = "Kullanıcı başına kullanım limiti", example = "1") int maxUsagePerUser,
        @Schema(description = "Geçerlilik başlangıcı") Instant validFrom,
        @Schema(description = "Geçerlilik bitişi") Instant validUntil,
        @Schema(description = "Aktif mi?") boolean active,
        @Schema(description = "Oluşturulma tarihi") Instant createdAt
) {

    public static CouponResponse fromDomain(Coupon coupon) {
        return new CouponResponse(
                coupon.getId(),
                coupon.getCode(),
                coupon.getDescription(),
                coupon.getDiscountType().name(),
                coupon.getDiscountValue(),
                MoneyResponse.fromDomain(coupon.getMaxDiscountAmount()),
                coupon.getAssignmentType().name(),
                coupon.getConditions().stream().map(CouponConditionRuleResponse::fromDomain).toList(),
                coupon.getMaxTotalUsage(),
                coupon.getCurrentUsageCount(),
                coupon.getMaxUsagePerUser(),
                coupon.getValidFrom(),
                coupon.getValidUntil(),
                coupon.isActive(),
                coupon.getCreatedAt()
        );
    }
}
