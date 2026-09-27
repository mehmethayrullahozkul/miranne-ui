package miranne.domain.usecase.favorite;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.service.FavoriteService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class CheckFavoriteUseCaseHandler extends UseCaseHandler<Boolean, CheckFavoriteRequest> {

    private final FavoriteService favoriteService;

    @Override
    @Transactional(readOnly = true)
    public Boolean handle(CheckFavoriteRequest input) {
        return execute(input);
    }

    @Override
    protected Boolean execute(CheckFavoriteRequest input) {
        return favoriteService.exists(input.userId(), input.productId());
    }
}
