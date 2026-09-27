package miranne.domain.usecase.order;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record CreateAuthenticatedOrderRequest(
        UUID userId,
        UUID shippingAddressId,
        UUID billingAddressId,
        String couponCode,
        boolean giftWrapping,
        String giftNote,
        String notes) implements UseCase {
}
