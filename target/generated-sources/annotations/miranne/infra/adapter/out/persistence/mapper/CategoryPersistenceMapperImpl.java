package miranne.infra.adapter.out.persistence.mapper;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import javax.annotation.processing.Generated;
import miranne.domain.model.category.Category;
import miranne.infra.adapter.out.persistence.entity.CategoryEntity;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-09-27T16:05:51+0300",
    comments = "version: 1.6.3, compiler: javac, environment: Java 25.0.1 (Oracle Corporation)"
)
@Component
public class CategoryPersistenceMapperImpl implements CategoryPersistenceMapper {

    @Override
    public Category toDomain(CategoryEntity entity) {
        if ( entity == null ) {
            return null;
        }

        UUID id = null;
        String name = null;
        String slug = null;
        UUID parentId = null;
        String imageUrl = null;
        int displayOrder = 0;
        boolean active = false;
        Instant createdAt = null;
        Instant updatedAt = null;

        id = entity.getId();
        name = entity.getName();
        slug = entity.getSlug();
        parentId = entity.getParentId();
        imageUrl = entity.getImageUrl();
        displayOrder = entity.getDisplayOrder();
        active = entity.isActive();
        createdAt = entity.getCreatedAt();
        updatedAt = entity.getUpdatedAt();

        Category category = new Category( id, name, slug, parentId, imageUrl, displayOrder, active, createdAt, updatedAt );

        return category;
    }

    @Override
    public CategoryEntity toEntity(Category domain) {
        if ( domain == null ) {
            return null;
        }

        CategoryEntity.CategoryEntityBuilder categoryEntity = CategoryEntity.builder();

        categoryEntity.id( domain.getId() );
        categoryEntity.name( domain.getName() );
        categoryEntity.slug( domain.getSlug() );
        categoryEntity.parentId( domain.getParentId() );
        categoryEntity.imageUrl( domain.getImageUrl() );
        categoryEntity.displayOrder( domain.getDisplayOrder() );
        categoryEntity.active( domain.isActive() );
        categoryEntity.createdAt( domain.getCreatedAt() );
        categoryEntity.updatedAt( domain.getUpdatedAt() );

        return categoryEntity.build();
    }

    @Override
    public List<Category> toDomainList(List<CategoryEntity> entities) {
        if ( entities == null ) {
            return null;
        }

        List<Category> list = new ArrayList<Category>( entities.size() );
        for ( CategoryEntity categoryEntity : entities ) {
            list.add( toDomain( categoryEntity ) );
        }

        return list;
    }
}
