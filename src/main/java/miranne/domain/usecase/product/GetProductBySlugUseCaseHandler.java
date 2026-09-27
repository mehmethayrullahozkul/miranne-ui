package miranne.domain.usecase.product;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.product.Product;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class GetProductBySlugUseCaseHandler extends UseCaseHandler<Product, GetProductBySlugRequest> {

    private final ProductService productService;

    @Override
    @Transactional(readOnly = true)
    public Product handle(GetProductBySlugRequest request) {
        return execute(request);
    }

    @Override
    protected Product execute(GetProductBySlugRequest request) {
        return productService.findBySlug(request.slug());
    }
}
