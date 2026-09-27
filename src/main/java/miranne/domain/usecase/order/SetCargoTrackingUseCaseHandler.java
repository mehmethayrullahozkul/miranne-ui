package miranne.domain.usecase.order;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.common.OrderStatus;
import miranne.domain.model.order.Order;
import miranne.domain.service.OrderService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class SetCargoTrackingUseCaseHandler extends UseCaseHandler<Order, SetCargoTrackingRequest> {

    private final OrderService orderService;

    @Override
    protected Order execute(SetCargoTrackingRequest request) {
        Order existing = orderService.findById(request.orderId());

        Order updated = new Order(
                existing.getId(), existing.getOrderNumber(), existing.getUserId(), existing.getGuestInfo(),
                existing.getItems(), existing.getStatus(), existing.getStatusHistory(),
                existing.getShippingAddress(), existing.getBillingAddress(),
                existing.getSubtotal(), existing.getDiscountAmount(), existing.getShippingCost(), existing.getTotalAmount(),
                existing.getCouponId(), existing.getCouponCode(), existing.getPaymentId(), existing.getPaymentStatus(),
                request.trackingLink(), request.cargoCompany(),
                existing.isGiftWrapping(), existing.getGiftNote(), existing.getNotes(),
                existing.getCreatedAt(), existing.getUpdatedAt());

        updated.transitionTo(OrderStatus.SHIPPED, null, "Cargo tracking set: " + request.cargoCompany());

        Order saved = orderService.save(updated);
        log.info("Order {} shipped via {} tracking: {}",
                saved.getOrderNumber(), request.cargoCompany(), request.trackingLink());
        return saved;
    }
}
