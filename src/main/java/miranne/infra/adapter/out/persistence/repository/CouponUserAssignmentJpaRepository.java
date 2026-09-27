package miranne.infra.adapter.out.persistence.repository;

import miranne.infra.adapter.out.persistence.entity.CouponUserAssignmentEntity;
import miranne.infra.adapter.out.persistence.entity.CouponUserAssignmentId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CouponUserAssignmentJpaRepository extends JpaRepository<CouponUserAssignmentEntity, CouponUserAssignmentId> {

    List<CouponUserAssignmentEntity> findByCouponId(UUID couponId);

    boolean existsByCouponIdAndUserId(UUID couponId, UUID userId);

    void deleteByCouponIdAndUserId(UUID couponId, UUID userId);
}
