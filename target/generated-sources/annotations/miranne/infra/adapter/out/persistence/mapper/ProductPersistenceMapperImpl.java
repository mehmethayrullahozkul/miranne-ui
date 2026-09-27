package miranne.infra.adapter.out.persistence.mapper;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import javax.annotation.processing.Generated;
import miranne.domain.model.common.Currency;
import miranne.domain.model.common.Money;
import miranne.domain.model.common.StockStatus;
import miranne.domain.model.product.Product;
import miranne.domain.model.product.ProductImage;
import miranne.infra.adapter.out.persistence.entity.ProductEntity;
import miranne.infra.adapter.out.persistence.entity.ProductImageEntity;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-09-27T16:05:51+0300",
    comments = "version: 1.6.3, compiler: javac, environment: Java 25.0.1 (Oracle Corporation)"
)
@Component
public class ProductPersistenceMapperImpl implements ProductPersistenceMapper {

    @Override
    public Product toDomain(ProductEntity entity) {
        if ( entity == null ) {
            return null;
        }

        Money price = null;
        List<ProductImage> images = null;
        UUID id = null;
        String name = null;
        String slug = null;
        String description = null;
        String sku = null;
        BigDecimal discountPercentage = null;
        StockStatus stockStatus = null;
        int stockQuantity = 0;
        UUID categoryId = null;
        boolean active = false;
        boolean featured = false;
        Instant createdAt = null;
        Instant updatedAt = null;

        price = toMoney( entity );
        images = productImageEntityListToProductImageList( entity.getImages() );
        id = entity.getId();
        name = entity.getName();
        slug = entity.getSlug();
        description = entity.getDescription();
        sku = entity.getSku();
        discountPercentage = entity.getDiscountPercentage();
        stockStatus = entity.getStockStatus();
        stockQuantity = entity.getStockQuantity();
        categoryId = entity.getCategoryId();
        active = entity.isActive();
        featured = entity.isFeatured();
        createdAt = entity.getCreatedAt();
        updatedAt = entity.getUpdatedAt();

        Product product = new Product( id, name, slug, description, sku, price, discountPercentage, stockStatus, stockQuantity, categoryId, images, active, featured, createdAt, updatedAt );

        return product;
    }

    @Override
    public ProductEntity toEntity(Product domain) {
        if ( domain == null ) {
            return null;
        }

        ProductEntity.ProductEntityBuilder productEntity = ProductEntity.builder();

        productEntity.priceAmount( domainPriceAmount( domain ) );
        productEntity.priceCurrency( currencyToString( domainPriceCurrency( domain ) ) );
        productEntity.images( productImageListToProductImageEntityList( domain.getImages() ) );
        productEntity.id( domain.getId() );
        productEntity.name( domain.getName() );
        productEntity.slug( domain.getSlug() );
        productEntity.description( domain.getDescription() );
        productEntity.sku( domain.getSku() );
        productEntity.discountPercentage( domain.getDiscountPercentage() );
        productEntity.stockStatus( domain.getStockStatus() );
        productEntity.stockQuantity( domain.getStockQuantity() );
        productEntity.categoryId( domain.getCategoryId() );
        productEntity.active( domain.isActive() );
        productEntity.featured( domain.isFeatured() );
        productEntity.createdAt( domain.getCreatedAt() );
        productEntity.updatedAt( domain.getUpdatedAt() );

        ProductEntity productEntityResult = productEntity.build();

        setProductBackReference( productEntityResult );

        return productEntityResult;
    }

    @Override
    public List<Product> toDomainList(List<ProductEntity> entities) {
        if ( entities == null ) {
            return null;
        }

        List<Product> list = new ArrayList<Product>( entities.size() );
        for ( ProductEntity productEntity : entities ) {
            list.add( toDomain( productEntity ) );
        }

        return list;
    }

    protected List<ProductImage> productImageEntityListToProductImageList(List<ProductImageEntity> list) {
        if ( list == null ) {
            return null;
        }

        List<ProductImage> list1 = new ArrayList<ProductImage>( list.size() );
        for ( ProductImageEntity productImageEntity : list ) {
            list1.add( imageToDomain( productImageEntity ) );
        }

        return list1;
    }

    private BigDecimal domainPriceAmount(Product product) {
        Money price = product.getPrice();
        if ( price == null ) {
            return null;
        }
        return price.getAmount();
    }

    private Currency domainPriceCurrency(Product product) {
        Money price = product.getPrice();
        if ( price == null ) {
            return null;
        }
        return price.getCurrency();
    }

    protected List<ProductImageEntity> productImageListToProductImageEntityList(List<ProductImage> list) {
        if ( list == null ) {
            return null;
        }

        List<ProductImageEntity> list1 = new ArrayList<ProductImageEntity>( list.size() );
        for ( ProductImage productImage : list ) {
            list1.add( imageToEntity( productImage ) );
        }

        return list1;
    }
}
