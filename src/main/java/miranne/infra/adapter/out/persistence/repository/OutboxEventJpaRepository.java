package miranne.infra.adapter.out.persistence.repository;

import miranne.infra.adapter.out.persistence.entity.OutboxEventEntity;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface OutboxEventJpaRepository extends JpaRepository<OutboxEventEntity, UUID> {

    @Query("SELECT o FROM OutboxEventEntity o WHERE o.queueName = :queueName " +
            "AND o.status IN ('PENDING', 'FAILED') " +
            "AND (o.nextRetryAt IS NULL OR o.nextRetryAt <= CURRENT_TIMESTAMP) " +
            "ORDER BY o.createdAt ASC")
    List<OutboxEventEntity> findPendingEvents(@Param("queueName") String queueName, Pageable pageable);
}
