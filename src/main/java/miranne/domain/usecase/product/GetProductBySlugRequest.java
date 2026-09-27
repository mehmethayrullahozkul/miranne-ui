package miranne.domain.usecase.product;

import miranne.domain.usecase.UseCase;

public record GetProductBySlugRequest(String slug) implements UseCase {
}
