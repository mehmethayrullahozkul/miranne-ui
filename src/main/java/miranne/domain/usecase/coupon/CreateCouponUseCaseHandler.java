package miranne.domain.usecase.coupon;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.service.CouponService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class CreateCouponUseCaseHandler extends UseCaseHandler<Coupon, CreateCouponRequest> {

    private final CouponService couponService;

    @Override
    protected Coupon execute(CreateCouponRequest input) {
        Coupon coupon = new Coupon(
                UUID.randomUUID(),
                input.code().toUpperCase(),
                input.description(),
                input.discountType(),
                input.discountValue(),
                input.maxDiscountAmount(),
                input.assignmentType(),
                input.conditions(),
                input.maxUsage(),
                0,
                input.maxUsagePerUser(),
                input.validFrom(),
                input.validUntil(),
                true,
                Instant.now()
        );

        Coupon saved = couponService.save(coupon);
        log.info("Coupon created: {}", saved.getCode());
        return saved;
    }
}
