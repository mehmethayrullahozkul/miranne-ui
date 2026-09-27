package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Kargo takip bilgisi ekleme isteği")
public record SetCargoTrackingRequest(
        @Schema(description = "Kargo takip bağlantısı", example = "https://www.yurticikargo.com/tr/online-servisler/gonderi-sorgula?code=123456") @NotBlank(message = "validation.notBlank") @Size(max = 500, message = "validation.size") String trackingLink,
        @Schema(description = "Kargo firması adı", example = "Yurtiçi Kargo") @NotBlank(message = "validation.notBlank") @Size(max = 100, message = "validation.size") String cargoCompany
) {
}
