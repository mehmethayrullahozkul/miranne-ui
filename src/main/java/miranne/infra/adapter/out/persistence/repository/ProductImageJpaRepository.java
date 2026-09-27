package miranne.infra.adapter.out.persistence.repository;

import miranne.infra.adapter.out.persistence.entity.ProductImageEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProductImageJpaRepository extends JpaRepository<ProductImageEntity, UUID> {

    List<ProductImageEntity> findByProductIdOrderByDisplayOrderAsc(UUID productId);

    Optional<ProductImageEntity> findByIdAndProductId(UUID id, UUID productId);
}
