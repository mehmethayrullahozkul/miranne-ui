package miranne.domain.usecase.coupon;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.common.Money;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.model.coupon.validation.CouponValidationChain;
import miranne.domain.model.coupon.validation.CouponValidationResult;
import miranne.domain.service.CouponService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ApplyCouponUseCaseHandler extends UseCaseHandler<Money, ApplyCouponRequest> {

    private final CouponService couponService;
    private final CouponValidationChain couponValidationChain;

    @Override
    @Transactional(readOnly = true)
    public Money handle(ApplyCouponRequest input) {
        return execute(input);
    }

    @Override
    protected Money execute(ApplyCouponRequest input) {
        Coupon coupon = couponService.findByCode(input.code());
        CouponValidationResult result = couponValidationChain.validate(coupon, input.context());
        if (!result.valid()) {
            throw new MiranneException(ErrorResponse.COUPON_CONDITION_NOT_MET, result.failureReason());
        }
        return result.discountAmount();
    }
}
