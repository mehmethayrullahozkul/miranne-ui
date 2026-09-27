package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.coupon.CouponAssignment;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.UUID;

@Schema(description = "Kupon kullanıcı ataması bilgileri")
public record CouponAssignmentResponse(
        @Schema(description = "Kupon ID") UUID couponId,
        @Schema(description = "Atanan kullanıcı ID") UUID userId,
        @Schema(description = "Atama tarihi") Instant assignedAt,
        @Schema(description = "Atamayı yapan admin ID") UUID assignedBy
) {

    public static CouponAssignmentResponse fromDomain(CouponAssignment assignment) {
        return new CouponAssignmentResponse(
                assignment.getCouponId(),
                assignment.getUserId(),
                assignment.getAssignedAt(),
                assignment.getAssignedBy()
        );
    }
}
