package miranne.domain.usecase.product;

import miranne.domain.usecase.UseCase;

import miranne.domain.model.common.StockStatus;

import java.util.UUID;

public record UpdateProductStockRequest(UUID productId, int quantity, StockStatus status) implements UseCase {
}
