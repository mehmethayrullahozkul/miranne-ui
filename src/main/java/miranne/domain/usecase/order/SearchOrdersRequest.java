package miranne.domain.usecase.order;

import miranne.domain.usecase.UseCase;

import miranne.domain.model.common.OrderStatus;

public record SearchOrdersRequest(
        String keyword,
        OrderStatus status,
        int page,
        int size) implements UseCase {
}
