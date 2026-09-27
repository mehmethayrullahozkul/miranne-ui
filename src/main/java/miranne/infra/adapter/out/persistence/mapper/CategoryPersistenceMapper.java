package miranne.infra.adapter.out.persistence.mapper;

import miranne.domain.model.category.Category;
import miranne.infra.adapter.out.persistence.entity.CategoryEntity;
import org.mapstruct.Mapper;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CategoryPersistenceMapper {

    Category toDomain(CategoryEntity entity);

    CategoryEntity toEntity(Category domain);

    List<Category> toDomainList(List<CategoryEntity> entities);
}
