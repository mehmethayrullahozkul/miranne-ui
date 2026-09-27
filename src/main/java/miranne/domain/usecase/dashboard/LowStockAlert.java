package miranne.domain.usecase.dashboard;

import java.util.UUID;

public record LowStockAlert(UUID productId, String productName, int quantity) {
}
