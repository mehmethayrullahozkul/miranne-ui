package miranne.domain.usecase.coupon;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.coupon.CouponAssignment;
import miranne.domain.service.CouponService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ListCouponAssignmentsUseCaseHandler extends UseCaseHandler<List<CouponAssignment>, ListCouponAssignmentsRequest> {

    private final CouponService couponService;

    @Override
    @Transactional(readOnly = true)
    public List<CouponAssignment> handle(ListCouponAssignmentsRequest request) {
        return execute(request);
    }

    @Override
    protected List<CouponAssignment> execute(ListCouponAssignmentsRequest request) {
        return couponService.findAssignments(request.couponId());
    }
}
