package miranne.domain.service;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.model.coupon.CouponAssignment;

import java.util.List;
import java.util.UUID;

public interface CouponService {
    Coupon findById(UUID id);
    Coupon findByCode(String code);
    PageResult<Coupon> search(String keyword, int page, int size);
    Coupon save(Coupon coupon);
    void incrementUsage(UUID id);
    void saveAssignment(CouponAssignment assignment);
    void deleteAssignment(UUID couponId, UUID userId);
    List<CouponAssignment> findAssignments(UUID couponId);
}
