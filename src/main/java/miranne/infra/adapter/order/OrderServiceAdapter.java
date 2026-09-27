package miranne.infra.adapter.order;

import lombok.RequiredArgsConstructor;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.common.OrderStatus;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.order.Order;
import miranne.domain.port.out.OrderPort;
import miranne.domain.service.OrderService;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderServiceAdapter implements OrderService {

    private final OrderPort orderPort;

    @Override
    public Order findById(UUID id) {
        return orderPort.findById(id)
                .orElseThrow(() -> new MiranneException(ErrorResponse.ORDER_NOT_FOUND));
    }

    @Override
    public Order findByOrderNumber(String orderNumber) {
        return orderPort.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new MiranneException(ErrorResponse.ORDER_NOT_FOUND));
    }

    @Override
    public PageResult<Order> findByUserId(UUID userId, int page, int size) {
        return orderPort.findByUserId(userId, page, size);
    }

    @Override
    public PageResult<Order> search(String keyword, OrderStatus status, int page, int size) {
        return orderPort.search(keyword, status, page, size);
    }

    @Override
    public long countByUserId(UUID userId) {
        return orderPort.countByUserId(userId);
    }

    @Override
    public String generateOrderNumber() {
        return orderPort.generateOrderNumber();
    }

    @Override
    public Order save(Order order) {
        return orderPort.save(order);
    }
}
