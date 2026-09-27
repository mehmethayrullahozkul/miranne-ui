package miranne.domain.usecase.product;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.product.Product;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class SearchProductsUseCaseHandler extends UseCaseHandler<PageResult<Product>, SearchProductsRequest> {

    private final ProductService productService;

    @Override
    @Transactional(readOnly = true)
    public PageResult<Product> handle(SearchProductsRequest input) {
        return execute(input);
    }

    @Override
    protected PageResult<Product> execute(SearchProductsRequest input) {
        return productService.search(input.keyword(), input.categoryId(), input.page(), input.size());
    }
}
