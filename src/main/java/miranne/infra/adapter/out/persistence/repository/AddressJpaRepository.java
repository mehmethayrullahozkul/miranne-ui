package miranne.infra.adapter.out.persistence.repository;

import miranne.infra.adapter.out.persistence.entity.AddressEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AddressJpaRepository extends JpaRepository<AddressEntity, UUID> {

    List<AddressEntity> findByUserId(UUID userId);

    Optional<AddressEntity> findByIdAndUserId(UUID id, UUID userId);
}
