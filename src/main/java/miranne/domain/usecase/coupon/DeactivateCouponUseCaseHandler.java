package miranne.domain.usecase.coupon;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.service.CouponService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class DeactivateCouponUseCaseHandler extends UseCaseHandler<Void, DeactivateCouponRequest> {

    private final CouponService couponService;

    @Override
    protected Void execute(DeactivateCouponRequest request) {
        Coupon existing = couponService.findById(request.couponId());

        Coupon deactivated = new Coupon(
                existing.getId(),
                existing.getCode(),
                existing.getDescription(),
                existing.getDiscountType(),
                existing.getDiscountValue(),
                existing.getMaxDiscountAmount(),
                existing.getAssignmentType(),
                existing.getConditions(),
                existing.getMaxTotalUsage(),
                existing.getCurrentUsageCount(),
                existing.getMaxUsagePerUser(),
                existing.getValidFrom(),
                existing.getValidUntil(),
                false,
                existing.getCreatedAt()
        );

        couponService.save(deactivated);
        log.info("Coupon deactivated: {}", existing.getCode());
        return null;
    }
}
