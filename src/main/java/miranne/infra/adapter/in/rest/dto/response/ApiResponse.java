package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.exception.ErrorDetail;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;

@Schema(description = "Standart API yanıt zarfı. Tüm endpoint'ler bu formatta yanıt döner.")
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiResponse<T>(
        @Schema(description = "İşlem başarılı mı?", example = "true") boolean success,
        @Schema(description = "Yanıt verisi (başarılı işlemlerde dolu)") T data,
        @Schema(description = "Hata detayları (başarısız işlemlerde dolu)") ErrorDetail error,
        @Schema(description = "Yanıt zaman damgası (UTC)") Instant timestamp
) {

    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(true, data, null, Instant.now());
    }

    public static <T> ApiResponse<T> error(ErrorDetail errorDetail) {
        return new ApiResponse<>(false, null, errorDetail, Instant.now());
    }
}
