package miranne.domain.event;

import java.util.UUID;

public record StockDepletedEvent(UUID productId, String productName, int remainingQuantity) {
}
