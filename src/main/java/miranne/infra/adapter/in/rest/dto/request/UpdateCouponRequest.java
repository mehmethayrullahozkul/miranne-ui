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

@Schema(description = "Kupon güncelleme isteği")
public record UpdateCouponRequest(
        @Schema(description = "Kupon kodu", example = "YAZ2024") @NotBlank(message = "validation.notBlank") @Size(max = 50, message = "validation.size") String code,
        @Schema(description = "Kupon açıklaması") @Size(max = 500, message = "validation.size") String description,
        @Schema(description = "İndirim tipi") @NotNull(message = "validation.notNull") DiscountType discountType,
        @Schema(description = "İndirim değeri", example = "15") @NotNull(message = "validation.notNull") @DecimalMin(value = "0.01", message = "validation.decimalMin") BigDecimal discountValue,
        @Schema(description = "Maksimum indirim tutarı") @DecimalMin(value = "0", message = "validation.decimalMin") BigDecimal maxDiscountAmount,
        @Schema(description = "Geçerlilik başlangıç tarihi") Instant validFrom,
        @Schema(description = "Geçerlilik bitiş tarihi") Instant validUntil,
        @Schema(description = "Toplam kullanım limiti") @Min(value = 0, message = "validation.min") int maxUsage,
        @Schema(description = "Kullanıcı başına kullanım limiti") @Min(value = 1, message = "validation.min") int maxUsagePerUser,
        @Schema(description = "Kupon koşulları") @Valid List<CouponConditionRuleRequest> conditions,
        @Schema(description = "Atama tipi") @NotNull(message = "validation.notNull") CouponAssignmentType assignmentType
) {
}
