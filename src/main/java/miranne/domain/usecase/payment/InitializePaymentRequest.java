package miranne.domain.usecase.payment;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record InitializePaymentRequest(
        UUID orderId,
        String cardHolderName,
        String cardNumber,
        String expireMonth,
        String expireYear,
        String cvc,
        String ip) implements UseCase {
}
