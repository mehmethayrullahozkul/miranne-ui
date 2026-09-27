package miranne.infra.adapter.in.rest.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(description = "Sayfalı yanıt zarfı")
public record PageResponse<T>(
        @Schema(description = "Mevcut sayfa verileri") List<T> content,
        @Schema(description = "Mevcut sayfa numarası (0'dan başlar)", example = "0") int page,
        @Schema(description = "Sayfa başına öğe sayısı", example = "20") int size,
        @Schema(description = "Toplam öğe sayısı", example = "142") long totalElements,
        @Schema(description = "Toplam sayfa sayısı", example = "8") int totalPages
) {
}
