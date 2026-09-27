package miranne.domain.usecase.order;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.order.Order;
import miranne.domain.service.OrderService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class UpdateOrderStatusUseCaseHandler extends UseCaseHandler<Order, UpdateOrderStatusRequest> {

    private final OrderService orderService;

    @Override
    protected Order execute(UpdateOrderStatusRequest request) {
        Order order = orderService.findById(request.orderId());
        order.transitionTo(request.newStatus(), request.adminId(), request.note());
        Order saved = orderService.save(order);
        log.info("Order {} status updated to {}", saved.getOrderNumber(), request.newStatus());
        return saved;
    }
}
