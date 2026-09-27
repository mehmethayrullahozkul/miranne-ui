package miranne.domain.usecase.dashboard;

import lombok.RequiredArgsConstructor;
import miranne.domain.model.common.Money;
import miranne.domain.model.common.OrderStatus;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.common.StockStatus;
import miranne.domain.model.product.Product;
import miranne.domain.service.OrderService;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.EmptyRequest;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GetDashboardStatsUseCaseHandler extends UseCaseHandler<DashboardStats, EmptyRequest> {

    private final OrderService orderService;
    private final ProductService productService;

    @Override
    @Transactional(readOnly = true)
    public DashboardStats handle(EmptyRequest input) {
        return execute(input);
    }

    @Override
    protected DashboardStats execute(EmptyRequest input) {
        long totalOrders = orderService.search(null, null, 0, 1).totalElements();
        long pendingOrders = orderService.search(null, OrderStatus.PENDING_PAYMENT, 0, 1).totalElements();

        Money todayRevenue = Money.zero();
        Money weekRevenue = Money.zero();
        Money monthRevenue = Money.zero();

        PageResult<Product> productPage = productService.search(null, null, 0, 100);
        List<LowStockAlert> lowStockAlerts = productPage.content().stream()
                .filter(p -> p.getStockStatus() == StockStatus.LOW_STOCK
                        || p.getStockStatus() == StockStatus.OUT_OF_STOCK)
                .map(p -> new LowStockAlert(p.getId(), p.getName(), p.getStockQuantity()))
                .toList();

        return new DashboardStats(totalOrders, pendingOrders, todayRevenue, weekRevenue, monthRevenue, lowStockAlerts);
    }
}
