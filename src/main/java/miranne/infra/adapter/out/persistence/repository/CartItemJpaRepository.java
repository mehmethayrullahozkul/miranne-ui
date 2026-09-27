package miranne.infra.adapter.out.persistence.repository;

import miranne.infra.adapter.out.persistence.entity.CartItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface CartItemJpaRepository extends JpaRepository<CartItemEntity, UUID> {
}
