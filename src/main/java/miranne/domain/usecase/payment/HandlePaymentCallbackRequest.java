package miranne.domain.usecase.payment;

import miranne.domain.usecase.UseCase;

public record HandlePaymentCallbackRequest(String token) implements UseCase {
}
