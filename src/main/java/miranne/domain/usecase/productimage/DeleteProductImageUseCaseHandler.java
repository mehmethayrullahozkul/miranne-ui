package miranne.domain.usecase.productimage;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.product.Product;
import miranne.domain.model.product.ProductImage;
import miranne.domain.port.out.FileStorage;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

import static miranne.infra.config.constants.StorageConstants.PRODUCT_IMAGES_BUCKET;

@Service
@RequiredArgsConstructor
@Slf4j
public class DeleteProductImageUseCaseHandler extends UseCaseHandler<Void, DeleteProductImageRequest> {

    private final ProductService productService;
    private final FileStorage fileStorage;

    @Override
    protected Void execute(DeleteProductImageRequest input) {
        Product product = productService.findById(input.productId());

        ProductImage imageToDelete = product.getImages().stream()
                .filter(img -> img.getId().equals(input.imageId()))
                .findFirst()
                .orElseThrow(() -> new MiranneException(ErrorResponse.PRODUCT_NOT_FOUND));

        String key = extractKeyFromUrl(imageToDelete.getUrl());
        fileStorage.delete(PRODUCT_IMAGES_BUCKET, key);

        List<ProductImage> updatedImages = product.getImages().stream()
                .filter(img -> !img.getId().equals(input.imageId()))
                .collect(Collectors.toList());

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

    private String extractKeyFromUrl(String url) {
        int lastSlashIndex = url.lastIndexOf('/');
        if (lastSlashIndex >= 0 && lastSlashIndex < url.length() - 1) {
            String possibleKey = url.substring(lastSlashIndex + 1);
            int secondLastSlash = url.lastIndexOf('/', lastSlashIndex - 1);
            if (secondLastSlash >= 0) {
                return url.substring(secondLastSlash + 1);
            }
            return possibleKey;
        }
        return url;
    }
}
