package miranne.domain.usecase.favorite;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.product.Product;
import miranne.domain.service.FavoriteService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ListFavoritesUseCaseHandler extends UseCaseHandler<PageResult<Product>, ListFavoritesRequest> {

    private final FavoriteService favoriteService;

    @Override
    @Transactional(readOnly = true)
    public PageResult<Product> handle(ListFavoritesRequest input) {
        return execute(input);
    }

    @Override
    protected PageResult<Product> execute(ListFavoritesRequest input) {
        return favoriteService.findByUserId(input.userId(), input.page(), input.size());
    }
}
