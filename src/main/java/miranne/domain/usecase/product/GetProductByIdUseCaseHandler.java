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
public class GetProductByIdUseCaseHandler extends UseCaseHandler<Product, GetProductByIdRequest> {

    private final ProductService productService;

    @Override
    @Transactional(readOnly = true)
    public Product handle(GetProductByIdRequest request) {
        return execute(request);
    }

    @Override
    protected Product execute(GetProductByIdRequest request) {
        return productService.findById(request.productId());
    }
}
