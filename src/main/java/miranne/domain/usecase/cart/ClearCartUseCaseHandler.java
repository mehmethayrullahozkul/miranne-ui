package miranne.domain.usecase.cart;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.service.CartService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class ClearCartUseCaseHandler extends UseCaseHandler<Void, ClearCartRequest> {

    private final CartService cartService;

    @Override
    protected Void execute(ClearCartRequest request) {
        cartService.deleteByUserId(request.userId());
        return null;
    }
}
