package miranne.infra.adapter.in.rest.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Kupon indirim hesaplama sonucu")
public record CouponDiscountResponse(
        @Schema(description = "Kupon kodu", example = "YAZ2024") String code,
        @Schema(description = "Hesaplanan indirim tutarı") MoneyResponse discountAmount
) {
}
