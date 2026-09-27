package miranne.domain.usecase.category;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record CreateCategoryRequest(String name, UUID parentId, String imageUrl, int displayOrder) implements UseCase {
}
