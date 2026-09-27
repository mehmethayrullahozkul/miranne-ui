package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Kategori güncelleme isteği")
public record UpdateCategoryRequest(
        @Schema(description = "Kategori adı", example = "Elektronik") @NotBlank(message = "validation.notBlank") @Size(max = 255, message = "validation.size") String name,
        @Schema(description = "Kategori görseli URL") @Size(max = 500, message = "validation.size") String imageUrl,
        @Schema(description = "Görüntülenme sırası", example = "1") @Min(value = 0, message = "validation.min") int displayOrder,
        @Schema(description = "Aktif mi?", example = "true") boolean active
) {
}
