package miranne.domain.usecase.category;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record GetCategoryByIdRequest(UUID categoryId) implements UseCase {
}
