package miranne.infra.adapter.out.persistence.repository;

import miranne.infra.adapter.out.persistence.entity.CouponUsageEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface CouponUsageJpaRepository extends JpaRepository<CouponUsageEntity, UUID> {

    int countByCouponIdAndUserId(UUID couponId, UUID userId);
}
