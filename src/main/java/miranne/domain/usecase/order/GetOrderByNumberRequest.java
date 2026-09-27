package miranne.domain.usecase.order;

import miranne.domain.usecase.UseCase;

public record GetOrderByNumberRequest(String orderNumber) implements UseCase {
}
