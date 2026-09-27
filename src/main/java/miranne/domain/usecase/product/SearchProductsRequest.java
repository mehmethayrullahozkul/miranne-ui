package miranne.domain.usecase.product;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record SearchProductsRequest(String keyword, UUID categoryId, int page, int size) implements UseCase {
}
