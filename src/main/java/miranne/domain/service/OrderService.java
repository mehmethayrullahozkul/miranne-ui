package miranne.domain.service;

import miranne.domain.model.common.OrderStatus;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.order.Order;

import java.util.UUID;

public interface OrderService {
    Order findById(UUID id);
    Order findByOrderNumber(String orderNumber);
    PageResult<Order> findByUserId(UUID userId, int page, int size);
    PageResult<Order> search(String keyword, OrderStatus status, int page, int size);
    long countByUserId(UUID userId);
    String generateOrderNumber();
    Order save(Order order);
}
