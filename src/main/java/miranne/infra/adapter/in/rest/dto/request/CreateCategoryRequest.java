package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.UUID;

@Schema(description = "Yeni kategori oluşturma isteği")
public record CreateCategoryRequest(
        @Schema(description = "Kategori adı", example = "Elektronik") @NotBlank(message = "validation.notBlank") @Size(max = 255, message = "validation.size") String name,
        @Schema(description = "Üst kategori ID (boş bırakılırsa ana kategori olur)") UUID parentId,
        @Schema(description = "Kategori görseli URL") @Size(max = 500, message = "validation.size") String imageUrl,
        @Schema(description = "Görüntülenme sırası", example = "1", minimum = "0") @Min(value = 0, message = "validation.min") int displayOrder
) {
}
