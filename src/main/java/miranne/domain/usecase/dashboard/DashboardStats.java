package miranne.domain.usecase.dashboard;

import miranne.domain.model.common.Money;

import java.util.List;

public record DashboardStats(long totalOrders, long pendingOrders, Money todayRevenue, Money weekRevenue,
                             Money monthRevenue, List<LowStockAlert> lowStockAlerts) {
}
