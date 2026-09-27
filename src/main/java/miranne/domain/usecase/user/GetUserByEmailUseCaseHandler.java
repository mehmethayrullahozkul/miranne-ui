package miranne.domain.usecase.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.user.User;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
@RequiredArgsConstructor
public class GetUserByEmailUseCaseHandler extends UseCaseHandler<User, GetUserByEmailRequest> {

    private UserService userService;

    @Override
    @Transactional(readOnly = true)
    public User handle(GetUserByEmailRequest request) {
        return execute(request);
    }

    @Override
    protected User execute(GetUserByEmailRequest request) {
        return userService.findByEmail(request.email());
    }
}
