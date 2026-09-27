package miranne.domain.usecase.order;

import miranne.domain.usecase.UseCase;

import miranne.domain.model.user.GuestInfo;

import java.util.List;

public record CreateGuestOrderRequest(
        GuestInfo guestInfo,
        List<OrderItemCommand> items,
        String couponCode,
        boolean giftWrapping,
        String giftNote,
        String notes) implements UseCase {
}
