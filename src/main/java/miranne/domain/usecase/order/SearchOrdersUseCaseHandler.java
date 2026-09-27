package miranne.domain.usecase.order;

import lombok.RequiredArgsConstructor;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.order.Order;
import miranne.domain.service.OrderService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SearchOrdersUseCaseHandler extends UseCaseHandler<PageResult<Order>, SearchOrdersRequest> {

    private final OrderService orderService;

    @Override
    protected PageResult<Order> execute(SearchOrdersRequest request) {
        return orderService.search(request.keyword(), request.status(), request.page(), request.size());
    }
}
