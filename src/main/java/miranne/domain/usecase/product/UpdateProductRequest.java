package miranne.domain.usecase.product;

import miranne.domain.usecase.UseCase;

import miranne.domain.model.common.Money;

import java.math.BigDecimal;
import java.util.UUID;

public record UpdateProductRequest(
        UUID id,
        String name,
        String description,
        String sku,
        Money price,
        BigDecimal discountPercentage,
        UUID categoryId,
        boolean active,
        boolean featured) implements UseCase {
}
