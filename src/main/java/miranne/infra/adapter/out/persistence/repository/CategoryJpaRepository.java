package miranne.infra.adapter.out.persistence.repository;

import miranne.infra.adapter.out.persistence.entity.CategoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CategoryJpaRepository extends JpaRepository<CategoryEntity, UUID> {

    Optional<CategoryEntity> findBySlug(String slug);

    List<CategoryEntity> findByParentIdIsNullOrderByDisplayOrderAsc();

    List<CategoryEntity> findByParentIdOrderByDisplayOrderAsc(UUID parentId);

    boolean existsBySlug(String slug);

    @Query("SELECT COUNT(p) > 0 FROM ProductEntity p WHERE p.categoryId = :categoryId")
    boolean hasProducts(@Param("categoryId") UUID categoryId);

    @Query("SELECT COUNT(c) > 0 FROM CategoryEntity c WHERE c.parentId = :categoryId")
    boolean hasSubcategories(@Param("categoryId") UUID categoryId);
}
