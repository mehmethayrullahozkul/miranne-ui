package miranne.domain.usecase.coupon;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.service.CouponService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class RevokeCouponFromUserUseCaseHandler extends UseCaseHandler<Void, RevokeCouponRequest> {

    private final CouponService couponService;

    @Override
    protected Void execute(RevokeCouponRequest input) {
        couponService.deleteAssignment(input.couponId(), input.userId());
        log.info("Coupon {} revoked from user {}", input.couponId(), input.userId());
        return null;
    }
}
