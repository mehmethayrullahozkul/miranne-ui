package miranne.domain.port.out;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.model.coupon.CouponAssignment;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Kupon ve kupon atama verilerinin kalıcı depolanması için çıkış portu. */
public interface CouponPort {

    /** Kuponu kaydeder veya günceller. */
    Coupon save(Coupon coupon);

    /** Kuponu ID ile arar. */
    Optional<Coupon> findById(UUID id);

    /** Kuponu kod ile arar. */
    Optional<Coupon> findByCode(String code);

    /** Kullanıcının bu kuponu kaç kez kullandığını sayar. */
    int countUsageByUser(UUID couponId, UUID userId);

    /** Kuponun toplam kullanım sayısını bir artırır. */
    void incrementUsage(UUID couponId);

    /** Kupon kodu veya açıklamasında arama yapar. */
    PageResult<Coupon> search(String keyword, int page, int size);

    /** Kuponu belirtilen kullanıcıya atar. */
    void saveAssignment(CouponAssignment assignment);

    /** Kullanıcının kupon atamasını kaldırır. */
    void deleteAssignment(UUID couponId, UUID userId);

    /** Kupona ait tüm kullanıcı atamalarını listeler. */
    List<CouponAssignment> findAssignments(UUID couponId);

    /** Kuponun belirtilen kullanıcıya atanmış olup olmadığını kontrol eder. */
    boolean isAssignedToUser(UUID couponId, UUID userId);
}
