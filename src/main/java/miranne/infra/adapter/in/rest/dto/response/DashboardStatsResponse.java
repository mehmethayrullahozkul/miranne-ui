package miranne.infra.adapter.in.rest.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import miranne.domain.usecase.dashboard.DashboardStats;
import miranne.domain.usecase.dashboard.LowStockAlert;

import java.util.List;
import java.util.UUID;

@Schema(description = "Yönetim paneli istatistikleri")
public record DashboardStatsResponse(
        @Schema(description = "Toplam sipariş sayısı", example = "1250") long totalOrders,
        @Schema(description = "Bekleyen sipariş sayısı", example = "15") long pendingOrders,
        @Schema(description = "Bugünkü gelir") MoneyResponse todayRevenue,
        @Schema(description = "Bu haftanın geliri") MoneyResponse weekRevenue,
        @Schema(description = "Bu ayın geliri") MoneyResponse monthRevenue,
        @Schema(description = "Düşük stok uyarıları") List<LowStockAlertResponse> lowStockAlerts
) {

    public static DashboardStatsResponse fromDomain(DashboardStats stats) {
        return new DashboardStatsResponse(
                stats.totalOrders(),
                stats.pendingOrders(),
                MoneyResponse.fromDomain(stats.todayRevenue()),
                MoneyResponse.fromDomain(stats.weekRevenue()),
                MoneyResponse.fromDomain(stats.monthRevenue()),
                stats.lowStockAlerts().stream().map(LowStockAlertResponse::fromDomain).toList()
        );
    }

    @Schema(description = "Düşük stok uyarısı")
    public record LowStockAlertResponse(
            @Schema(description = "Ürün ID") UUID productId,
            @Schema(description = "Ürün adı") String productName,
            @Schema(description = "Kalan stok miktarı", example = "3") int quantity) {
        public static LowStockAlertResponse fromDomain(LowStockAlert alert) {
            return new LowStockAlertResponse(alert.productId(), alert.productName(), alert.quantity());
        }
    }
}
