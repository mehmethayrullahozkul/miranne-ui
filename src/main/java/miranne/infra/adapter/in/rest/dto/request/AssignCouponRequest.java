package miranne.infra.adapter.in.rest.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;
import java.util.UUID;

@Schema(description = "Kupon kullanıcılara atama isteği")
public record AssignCouponRequest(
        @Schema(description = "Kuponun atanacağı kullanıcı ID listesi") @NotEmpty(message = "validation.notEmpty") List<UUID> userIds
) {
}
