package miranne.domain.usecase.product;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.event.StockDepletedEvent;
import miranne.domain.model.common.StockStatus;
import miranne.domain.model.product.Product;
import miranne.domain.port.out.DomainEventPublisher;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@RequiredArgsConstructor
@Slf4j
public class UpdateProductStockUseCaseHandler extends UseCaseHandler<Void, UpdateProductStockRequest> {

    private final ProductService productService;
    private final DomainEventPublisher eventPublisher;

    @Override
    protected Void execute(UpdateProductStockRequest input) {
        Product product = productService.findById(input.productId());

        Product updatedProduct = new Product(
                product.getId(),
                product.getName(),
                product.getSlug(),
                product.getDescription(),
                product.getSku(),
                product.getPrice(),
                product.getDiscountPercentage(),
                input.status(),
                input.quantity(),
                product.getCategoryId(),
                product.getImages(),
                product.isActive(),
                product.isFeatured(),
                product.getCreatedAt(),
                Instant.now()
        );

        productService.save(updatedProduct);

        if (input.quantity() <= 5 && input.status() == StockStatus.LOW_STOCK) {
            eventPublisher.publish(new StockDepletedEvent(product.getId(), product.getName(), input.quantity()));
        }

        return null;
    }
}
