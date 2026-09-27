package miranne.domain.usecase.category;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record ListSubcategoriesRequest(UUID parentId) implements UseCase {
}
