package miranne.domain.usecase.coupon;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.service.CouponService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class SearchCouponsUseCaseHandler extends UseCaseHandler<PageResult<Coupon>, SearchCouponsRequest> {

    private final CouponService couponService;

    @Override
    @Transactional(readOnly = true)
    public PageResult<Coupon> handle(SearchCouponsRequest input) {
        return execute(input);
    }

    @Override
    protected PageResult<Coupon> execute(SearchCouponsRequest input) {
        return couponService.search(input.keyword(), input.page(), input.size());
    }
}
