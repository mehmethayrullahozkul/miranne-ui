package miranne.domain.usecase.coupon;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.service.CouponService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class GetCouponByCodeUseCaseHandler extends UseCaseHandler<Coupon, GetCouponByCodeRequest> {

    private final CouponService couponService;

    @Override
    @Transactional(readOnly = true)
    public Coupon handle(GetCouponByCodeRequest request) {
        return execute(request);
    }

    @Override
    protected Coupon execute(GetCouponByCodeRequest request) {
        return couponService.findByCode(request.code());
    }
}
