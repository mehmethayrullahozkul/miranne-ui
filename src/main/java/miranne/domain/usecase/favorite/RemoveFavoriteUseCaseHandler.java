package miranne.domain.usecase.favorite;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.service.FavoriteService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class RemoveFavoriteUseCaseHandler extends UseCaseHandler<Void, RemoveFavoriteRequest> {

    private final FavoriteService favoriteService;

    @Override
    protected Void execute(RemoveFavoriteRequest input) {
        favoriteService.remove(input.userId(), input.productId());
        return null;
    }
}
