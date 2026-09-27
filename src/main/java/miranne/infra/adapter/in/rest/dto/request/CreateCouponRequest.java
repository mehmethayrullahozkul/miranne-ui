package miranne.infra.adapter.in.rest.dto.request;

import miranne.domain.model.common.CouponAssignmentType;
import miranne.domain.model.common.DiscountType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Schema(description = "Yeni kupon oluşturma isteği")
public record CreateCouponRequest(
        @Schema(description = "Kupon kodu (benzersiz)", example = "YAZ2024") @NotBlank(message = "validation.notBlank") @Size(max = 50, message = "validation.size") String code,
        @Schema(description = "Kupon açıklaması", example = "Yaz sezonu %10 indirim kuponu") @Size(max = 500, message = "validation.size") String description,
        @Schema(description = "İndirim tipi: PERCENTAGE veya FIXED_AMOUNT") @NotNull(message = "validation.notNull") DiscountType discountType,
        @Schema(description = "İndirim değeri (yüzde veya sabit tutar)", example = "10") @NotNull(message = "validation.notNull") @DecimalMin(value = "0.01", message = "validation.decimalMin") BigDecimal discountValue,
        @Schema(description = "Maksimum indirim tutarı (yüzdelik indirimlerde tavan)", example = "500") @DecimalMin(value = "0", message = "validation.decimalMin") BigDecimal maxDiscountAmount,
        @Schema(description = "Geçerlilik başlangıç tarihi") Instant validFrom,
        @Schema(description = "Geçerlilik bitiş tarihi") Instant validUntil,
        @Schema(description = "Toplam kullanım limiti (0 = sınırsız)", example = "1000") @Min(value = 0, message = "validation.min") int maxUsage,
        @Schema(description = "Kullanıcı başına kullanım limiti", example = "1", minimum = "1") @Min(value = 1, message = "validation.min") int maxUsagePerUser,
        @Schema(description = "Kupon koşulları listesi") @Valid List<CouponConditionRuleRequest> conditions,
        @Schema(description = "Atama tipi: ALL_USERS veya SPECIFIC_USERS") @NotNull(message = "validation.notNull") CouponAssignmentType assignmentType
) {
}
