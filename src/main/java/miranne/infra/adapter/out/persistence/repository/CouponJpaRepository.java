package miranne.infra.adapter.out.persistence.repository;

import miranne.infra.adapter.out.persistence.entity.CouponEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface CouponJpaRepository extends JpaRepository<CouponEntity, UUID> {

    Optional<CouponEntity> findByCode(String code);

    Page<CouponEntity> findByCodeContainingIgnoreCase(String keyword, Pageable pageable);
}
