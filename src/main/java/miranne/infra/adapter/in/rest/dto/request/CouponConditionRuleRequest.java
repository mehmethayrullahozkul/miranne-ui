package miranne.infra.adapter.in.rest.dto.request;

import miranne.domain.model.common.CouponConditionType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Schema(description = "Kupon koşul kuralı")
public record CouponConditionRuleRequest(
        @Schema(description = "Koşul tipi: MIN_ORDER_AMOUNT, MIN_PRODUCT_COUNT, CATEGORY_SPECIFIC, USER_SPECIFIC, FIRST_ORDER_ONLY") @NotNull(message = "validation.notNull") CouponConditionType type,
        @Schema(description = "Koşul değeri (tip'e göre: tutar, adet, kategori ID, kullanıcı ID veya 'true')", example = "500") @NotBlank(message = "validation.notBlank") String value
) {
}
