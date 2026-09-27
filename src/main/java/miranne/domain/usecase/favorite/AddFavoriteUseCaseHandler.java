package miranne.domain.usecase.favorite;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.service.FavoriteService;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AddFavoriteUseCaseHandler extends UseCaseHandler<Void, AddFavoriteRequest> {

    private final FavoriteService favoriteService;
    private final ProductService productService;

    @Override
    protected Void execute(AddFavoriteRequest input) {
        if (favoriteService.exists(input.userId(), input.productId())) {
            throw new MiranneException(ErrorResponse.FAVORITE_ALREADY_EXISTS);
        }
        productService.findById(input.productId());
        favoriteService.add(input.userId(), input.productId());
        return null;
    }
}
