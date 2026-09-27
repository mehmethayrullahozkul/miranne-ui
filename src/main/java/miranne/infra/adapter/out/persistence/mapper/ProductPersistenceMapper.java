package miranne.infra.adapter.out.persistence.mapper;

import miranne.domain.model.common.Currency;
import miranne.domain.model.common.Money;
import miranne.domain.model.product.Product;
import miranne.domain.model.product.ProductImage;
import miranne.infra.adapter.out.persistence.entity.ProductEntity;
import miranne.infra.adapter.out.persistence.entity.ProductImageEntity;
import org.mapstruct.*;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ProductPersistenceMapper {

    @Mapping(source = ".", target = "price", qualifiedByName = "toMoney")
    Product toDomain(ProductEntity entity);

    @Mapping(source = "price.amount", target = "priceAmount")
    @Mapping(source = "price.currency", target = "priceCurrency", qualifiedByName = "currencyToString")
    @Mapping(target = "images", source = "images")
    ProductEntity toEntity(Product domain);

    List<Product> toDomainList(List<ProductEntity> entities);

    default ProductImage imageToDomain(ProductImageEntity entity) {
        if (entity == null) return null;
        return new ProductImage(
                entity.getId(), entity.getUrl(), entity.getAltText(),
                entity.getDisplayOrder(), entity.isPrimary()
        );
    }

    default ProductImageEntity imageToEntity(ProductImage domain) {
        if (domain == null) return null;
        return ProductImageEntity.builder()
                .id(domain.getId())
                .url(domain.getUrl())
                .altText(domain.getAltText())
                .displayOrder(domain.getDisplayOrder())
                .isPrimary(domain.isPrimary())
                .build();
    }

    @Named("toMoney")
    default Money toMoney(ProductEntity entity) {
        return Money.of(entity.getPriceAmount(), Currency.valueOf(entity.getPriceCurrency()));
    }

    @Named("currencyToString")
    default String currencyToString(Currency currency) {
        return currency.name();
    }

    @AfterMapping
    default void setProductBackReference(@MappingTarget ProductEntity entity) {
        if (entity.getImages() != null) {
            entity.getImages().forEach(image -> image.setProduct(entity));
        }
    }
}
