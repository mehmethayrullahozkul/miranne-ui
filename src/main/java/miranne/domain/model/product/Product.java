package miranne.domain.model.product;

import miranne.domain.model.common.Money;
import miranne.domain.model.common.StockStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public class Product {

    private final UUID id;
    private final String name;
    private final String slug;
    private final String description;
    private final String sku;
    private final Money price;
    private final BigDecimal discountPercentage;
    private final StockStatus stockStatus;
    private final int stockQuantity;
    private final UUID categoryId;
    private final List<ProductImage> images;
    private final boolean active;
    private final boolean featured;
    private final Instant createdAt;
    private final Instant updatedAt;

    public Product(UUID id, String name, String slug, String description, String sku,
                   Money price, BigDecimal discountPercentage, StockStatus stockStatus,
                   int stockQuantity, UUID categoryId, List<ProductImage> images,
                   boolean active, boolean featured, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.name = name;
        this.slug = slug;
        this.description = description;
        this.sku = sku;
        this.price = price;
        this.discountPercentage = discountPercentage;
        this.stockStatus = stockStatus;
        this.stockQuantity = stockQuantity;
        this.categoryId = categoryId;
        this.images = images != null ? List.copyOf(images) : Collections.emptyList();
        this.active = active;
        this.featured = featured;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Money getEffectivePrice() {
        if (discountPercentage != null && discountPercentage.compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal remaining = BigDecimal.valueOf(100).subtract(discountPercentage);
            return price.percentage(remaining);
        }
        return price;
    }

    public Optional<ProductImage> getPrimaryImage() {
        return images.stream()
                .filter(ProductImage::isPrimary)
                .findFirst();
    }

    public boolean isInStock() {
        return stockStatus == StockStatus.IN_STOCK || stockStatus == StockStatus.LOW_STOCK;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getSlug() {
        return slug;
    }

    public String getDescription() {
        return description;
    }

    public String getSku() {
        return sku;
    }

    public Money getPrice() {
        return price;
    }

    public BigDecimal getDiscountPercentage() {
        return discountPercentage;
    }

    public StockStatus getStockStatus() {
        return stockStatus;
    }

    public int getStockQuantity() {
        return stockQuantity;
    }

    public UUID getCategoryId() {
        return categoryId;
    }

    public List<ProductImage> getImages() {
        return images;
    }

    public boolean isActive() {
        return active;
    }

    public boolean isFeatured() {
        return featured;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
