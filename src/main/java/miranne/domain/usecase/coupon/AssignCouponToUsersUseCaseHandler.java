package miranne.domain.usecase.coupon;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.coupon.CouponAssignment;
import miranne.domain.service.CouponService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AssignCouponToUsersUseCaseHandler extends UseCaseHandler<Void, AssignCouponRequest> {

    private final CouponService couponService;

    @Override
    protected Void execute(AssignCouponRequest input) {
        for (UUID userId : input.userIds()) {
            CouponAssignment assignment = new CouponAssignment(
                    input.couponId(), userId, Instant.now(), input.assignedBy());
            couponService.saveAssignment(assignment);
        }
        log.info("Coupon {} assigned to {} users by {}", input.couponId(), input.userIds().size(), input.assignedBy());
        return null;
    }
}
