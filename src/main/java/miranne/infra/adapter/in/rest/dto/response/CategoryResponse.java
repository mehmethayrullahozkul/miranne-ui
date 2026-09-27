package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.category.Category;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.UUID;

@Schema(description = "Kategori bilgileri")
public record CategoryResponse(
        @Schema(description = "Kategori ID") UUID id,
        @Schema(description = "Kategori adı", example = "Elektronik") String name,
        @Schema(description = "URL-dostu slug", example = "elektronik") String slug,
        @Schema(description = "Üst kategori ID (ana kategori ise null)") UUID parentId,
        @Schema(description = "Kategori görseli URL") String imageUrl,
        @Schema(description = "Görüntülenme sırası", example = "1") int displayOrder,
        @Schema(description = "Aktif mi?") boolean active,
        @Schema(description = "Oluşturulma tarihi") Instant createdAt,
        @Schema(description = "Son güncelleme tarihi") Instant updatedAt
) {

    public static CategoryResponse fromDomain(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getParentId(),
                category.getImageUrl(),
                category.getDisplayOrder(),
                category.isActive(),
                category.getCreatedAt(),
                category.getUpdatedAt()
        );
    }
}
