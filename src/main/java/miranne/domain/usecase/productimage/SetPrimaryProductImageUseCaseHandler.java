package miranne.domain.usecase.productimage;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.product.Product;
import miranne.domain.model.product.ProductImage;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SetPrimaryProductImageUseCaseHandler extends UseCaseHandler<Void, SetPrimaryProductImageRequest> {

    private final ProductService productService;

    @Override
    protected Void execute(SetPrimaryProductImageRequest input) {
        Product product = productService.findById(input.productId());

        List<ProductImage> updatedImages = product.getImages().stream()
                .map(img -> new ProductImage(
                        img.getId(),
                        img.getUrl(),
                        img.getAltText(),
                        img.getDisplayOrder(),
                        img.getId().equals(input.imageId())
                ))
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
}
