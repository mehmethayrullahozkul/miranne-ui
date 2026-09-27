package miranne.domain.usecase.product;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class DeleteProductUseCaseHandler extends UseCaseHandler<Void, DeleteProductRequest> {

    private final ProductService productService;

    @Override
    protected Void execute(DeleteProductRequest request) {
        productService.deleteById(request.productId());
        return null;
    }
}
