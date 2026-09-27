package miranne.domain.usecase.category;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record UpdateCategoryRequest(UUID id, String name, String imageUrl, int displayOrder, boolean active) implements UseCase {
}
