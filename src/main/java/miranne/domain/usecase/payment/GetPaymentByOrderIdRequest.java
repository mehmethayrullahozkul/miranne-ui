package miranne.domain.usecase.payment;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record GetPaymentByOrderIdRequest(UUID orderId) implements UseCase {
}
