package miranne.domain.usecase.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResetPasswordUseCaseHandler extends UseCaseHandler<Void, ResetPasswordRequest> {

    @Override
    protected Void execute(ResetPasswordRequest input) {
        log.warn("Password reset with token is not fully implemented yet. Token: {}", input.token());
        return null;
    }
}
