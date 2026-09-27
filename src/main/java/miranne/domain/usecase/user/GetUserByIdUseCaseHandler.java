package miranne.domain.usecase.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.user.User;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class GetUserByIdUseCaseHandler extends UseCaseHandler<User, GetUserByIdRequest> {

    private final UserService userService;

    @Override
    @Transactional(readOnly = true)
    public User handle(GetUserByIdRequest request) {
        return execute(request);
    }

    @Override
    protected User execute(GetUserByIdRequest request) {
        return userService.findById(request.userId());
    }
}
