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
public class UpdateCouponUseCaseHandler extends UseCaseHandler<Coupon, UpdateCouponRequest> {

    private final CouponService couponService;

    @Override
    protected Coupon execute(UpdateCouponRequest input) {
        Coupon existing = couponService.findById(input.id());

        Coupon updated = new Coupon(
                existing.getId(),
                input.code().toUpperCase(),
                input.description(),
                input.discountType(),
                input.discountValue(),
                input.maxDiscountAmount(),
                input.assignmentType(),
                input.conditions(),
                input.maxUsage(),
                existing.getCurrentUsageCount(),
                input.maxUsagePerUser(),
                input.validFrom(),
                input.validUntil(),
                existing.isActive(),
                existing.getCreatedAt()
        );

        Coupon saved = couponService.save(updated);
        log.info("Coupon updated: {}", saved.getCode());
        return saved;
    }
}
