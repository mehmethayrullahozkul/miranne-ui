package miranne.domain.usecase.order;

import lombok.RequiredArgsConstructor;
import miranne.domain.model.order.Order;
import miranne.domain.service.OrderService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class GetOrderByNumberUseCaseHandler extends UseCaseHandler<Order, GetOrderByNumberRequest> {

    private final OrderService orderService;

    @Override
    protected Order execute(GetOrderByNumberRequest request) {
        return orderService.findByOrderNumber(request.orderNumber());
    }
}
