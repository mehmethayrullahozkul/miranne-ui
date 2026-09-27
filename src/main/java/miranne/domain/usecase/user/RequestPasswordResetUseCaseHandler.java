package miranne.domain.usecase.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.event.PasswordResetRequestedEvent;
import miranne.domain.model.user.User;
import miranne.domain.port.out.DomainEventPublisher;
import miranne.domain.port.out.EmailSender;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class RequestPasswordResetUseCaseHandler extends UseCaseHandler<Void, RequestPasswordResetRequest> {

    private final UserService userService;
    private final DomainEventPublisher eventPublisher;
    private final EmailSender emailSender;

    @Override
    protected Void execute(RequestPasswordResetRequest request) {
        User user = userService.findByEmail(request.email());

        String resetToken = UUID.randomUUID().toString();

        eventPublisher.publish(new PasswordResetRequestedEvent(user.getId(), request.email(), resetToken));
        emailSender.sendPasswordReset(request.email(), resetToken);

        return null;
    }
}
