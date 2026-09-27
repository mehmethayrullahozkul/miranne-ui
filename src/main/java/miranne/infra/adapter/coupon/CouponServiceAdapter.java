package miranne.infra.adapter.coupon;

import lombok.RequiredArgsConstructor;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.model.coupon.CouponAssignment;
import miranne.domain.port.out.CouponPort;
import miranne.domain.service.CouponService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CouponServiceAdapter implements CouponService {

    private final CouponPort couponPort;

    @Override
    public Coupon findById(UUID id) {
        return couponPort.findById(id)
                .orElseThrow(() -> new MiranneException(ErrorResponse.COUPON_NOT_FOUND));
    }

    @Override
    public Coupon findByCode(String code) {
        return couponPort.findByCode(code)
                .orElseThrow(() -> new MiranneException(ErrorResponse.COUPON_NOT_FOUND));
    }

    @Override
    public PageResult<Coupon> search(String keyword, int page, int size) {
        return couponPort.search(keyword, page, size);
    }

    @Override
    public Coupon save(Coupon coupon) {
        return couponPort.save(coupon);
    }

    @Override
    public void incrementUsage(UUID id) {
        couponPort.incrementUsage(id);
    }

    @Override
    public void saveAssignment(CouponAssignment assignment) {
        couponPort.saveAssignment(assignment);
    }

    @Override
    public void deleteAssignment(UUID couponId, UUID userId) {
        couponPort.deleteAssignment(couponId, userId);
    }

    @Override
    public List<CouponAssignment> findAssignments(UUID couponId) {
        return couponPort.findAssignments(couponId);
    }
}
