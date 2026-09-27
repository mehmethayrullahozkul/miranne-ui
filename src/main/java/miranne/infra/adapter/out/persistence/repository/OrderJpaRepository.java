package miranne.infra.adapter.out.persistence.repository;

import miranne.infra.adapter.out.persistence.entity.OrderEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface OrderJpaRepository extends JpaRepository<OrderEntity, UUID> {

    Optional<OrderEntity> findByOrderNumber(String orderNumber);

    Page<OrderEntity> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);

    long countByUserId(UUID userId);

    @Query("SELECT o FROM OrderEntity o WHERE " +
            "(:keyword IS NULL OR LOWER(o.orderNumber) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
            "(:status IS NULL OR o.status = :status)")
    Page<OrderEntity> search(@Param("keyword") String keyword, @Param("status") String status, Pageable pageable);

    @Query("SELECT COUNT(o) FROM OrderEntity o WHERE CAST(o.createdAt AS date) = CURRENT_DATE")
    long countOrdersToday();

    @Query("SELECT COUNT(o) FROM OrderEntity o WHERE CAST(o.createdAt AS date) = CURRENT_DATE")
    long getDailySequence();
}
