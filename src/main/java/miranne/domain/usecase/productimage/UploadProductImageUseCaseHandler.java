package miranne.domain.usecase.productimage;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.product.Product;
import miranne.domain.model.product.ProductImage;
import miranne.domain.port.out.FileStorage;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static miranne.infra.config.constants.StorageConstants.PRODUCT_IMAGES_BUCKET;

@Service
@RequiredArgsConstructor
@Slf4j
public class UploadProductImageUseCaseHandler extends UseCaseHandler<Void, UploadProductImageRequest> {

    private final ProductService productService;
    private final FileStorage fileStorage;

    @Override
    protected Void execute(UploadProductImageRequest input) {
        Product product = productService.findById(input.productId());

        String extension = getExtensionFromContentType(input.contentType());
        String key = input.productId() + "/" + UUID.randomUUID() + extension;

        FileStorage.FileUploadResult result = fileStorage.upload(PRODUCT_IMAGES_BUCKET, key, input.content(), input.contentType());

        boolean isPrimary = product.getImages().isEmpty();
        int displayOrder = product.getImages().size();

        ProductImage newImage = new ProductImage(
                UUID.randomUUID(),
                result.url(),
                input.altText(),
                displayOrder,
                isPrimary
        );

        List<ProductImage> updatedImages = new ArrayList<>(product.getImages());
        updatedImages.add(newImage);

        Product updatedProduct = new Product(
                product.getId(),
                product.getName(),
                product.getSlug(),
                product.getDescription(),
                product.getSku(),
                product.getPrice(),
                product.getDiscountPercentage(),
                product.getStockStatus(),
                product.getStockQuantity(),
                product.getCategoryId(),
                updatedImages,
                product.isActive(),
                product.isFeatured(),
                product.getCreatedAt(),
                product.getUpdatedAt()
        );

        productService.save(updatedProduct);
        return null;
    }

    private String getExtensionFromContentType(String contentType) {
        return switch (contentType) {
            case "image/png" -> ".png";
            case "image/gif" -> ".gif";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
    }
}
