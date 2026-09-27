package miranne.domain.usecase.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.event.UserRegisteredEvent;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.common.UserRole;
import miranne.domain.model.user.Email;
import miranne.domain.model.user.PhoneNumber;
import miranne.domain.model.user.User;
import miranne.domain.port.out.DomainEventPublisher;
import miranne.domain.port.out.EmailSender;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class RegisterUserUseCaseHandler extends UseCaseHandler<User, RegisterUserRequest> {

    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final DomainEventPublisher eventPublisher;
    private final EmailSender emailSender;

    @Override
    protected User execute(RegisterUserRequest input) {
        if (userService.existsByEmail(input.email())) {
            throw new MiranneException(ErrorResponse.USER_ALREADY_EXISTS);
        }

        Email emailVO = new Email(input.email());
        PhoneNumber phoneVO = new PhoneNumber(input.phone());
        String passwordHash = passwordEncoder.encode(input.password());
        Instant now = Instant.now();

        User user = new User(
                UUID.randomUUID(),
                emailVO,
                passwordHash,
                input.firstName(),
                input.lastName(),
                phoneVO,
                UserRole.CUSTOMER,
                new ArrayList<>(),
                true,
                now,
                now
        );

        User savedUser = userService.save(user);

        eventPublisher.publish(new UserRegisteredEvent(savedUser.getId(), emailVO.getValue(), input.firstName()));
        emailSender.sendWelcome(emailVO.getValue(), input.firstName());

        return savedUser;
    }
}
