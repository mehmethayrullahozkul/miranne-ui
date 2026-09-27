package miranne.domain.usecase.productimage;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.product.Product;
import miranne.domain.model.product.ProductImage;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReorderProductImagesUseCaseHandler extends UseCaseHandler<Void, ReorderProductImagesRequest> {

    private final ProductService productService;

    @Override
    protected Void execute(ReorderProductImagesRequest input) {
        Product product = productService.findById(input.productId());

        Map<java.util.UUID, ProductImage> imageMap = product.getImages().stream()
                .collect(Collectors.toMap(ProductImage::getId, img -> img));

        List<ProductImage> reorderedImages = IntStream.range(0, input.imageIds().size())
                .mapToObj(i -> {
                    ProductImage original = imageMap.get(input.imageIds().get(i));
                    return new ProductImage(
                            original.getId(),
                            original.getUrl(),
                            original.getAltText(),
                            i,
                            original.isPrimary()
                    );
                })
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
                reorderedImages,
                product.isActive(),
                product.isFeatured(),
                product.getCreatedAt(),
                product.getUpdatedAt()
        );

        productService.save(updatedProduct);
        return null;
    }
}
