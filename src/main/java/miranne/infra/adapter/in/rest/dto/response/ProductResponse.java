package miranne.infra.adapter.in.rest.dto.response;

import miranne.domain.model.product.Product;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Schema(description = "Ürün bilgileri")
public record ProductResponse(
        @Schema(description = "Ürün ID") UUID id,
        @Schema(description = "Ürün adı", example = "Samsung Galaxy S24 Ultra") String name,
        @Schema(description = "URL-dostu slug", example = "samsung-galaxy-s24-ultra") String slug,
        @Schema(description = "Ürün açıklaması") String description,
        @Schema(description = "Stok takip kodu", example = "SGS24U-256-BLK") String sku,
        @Schema(description = "Liste fiyatı") MoneyResponse price,
        @Schema(description = "İndirimli fiyat (indirim yoksa liste fiyatına eşit)") MoneyResponse effectivePrice,
        @Schema(description = "İndirim yüzdesi", example = "10") BigDecimal discountPercentage,
        @Schema(description = "Stok durumu", example = "IN_STOCK", allowableValues = {"IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "PRE_ORDER"}) String stockStatus,
        @Schema(description = "Stok miktarı", example = "45") int stockQuantity,
        @Schema(description = "Kategori ID") UUID categoryId,
        @Schema(description = "Ürün görselleri") List<ProductImageResponse> images,
        @Schema(description = "Ürün aktif mi?") boolean active,
        @Schema(description = "Öne çıkan ürün mü?") boolean featured,
        @Schema(description = "Oluşturulma tarihi") Instant createdAt,
        @Schema(description = "Son güncelleme tarihi") Instant updatedAt
) {

    public static ProductResponse fromDomain(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getSlug(),
                product.getDescription(),
                product.getSku(),
                MoneyResponse.fromDomain(product.getPrice()),
                MoneyResponse.fromDomain(product.getEffectivePrice()),
                product.getDiscountPercentage(),
                product.getStockStatus().name(),
                product.getStockQuantity(),
                product.getCategoryId(),
                product.getImages().stream().map(ProductImageResponse::fromDomain).toList(),
                product.isActive(),
                product.isFeatured(),
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }
}
