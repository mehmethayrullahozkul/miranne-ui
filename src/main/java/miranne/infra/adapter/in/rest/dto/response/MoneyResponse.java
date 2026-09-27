package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.common.Money;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;

@Schema(description = "Para birimi ile tutar")
public record MoneyResponse(
        @Schema(description = "Tutar", example = "1299.99") BigDecimal amount,
        @Schema(description = "Para birimi", example = "TRY", allowableValues = {"TRY", "USD", "EUR"}) String currency
) {

    public static MoneyResponse fromDomain(Money money) {
        if (money == null) return null;
        return new MoneyResponse(money.getAmount(), money.getCurrency().name());
    }
}
