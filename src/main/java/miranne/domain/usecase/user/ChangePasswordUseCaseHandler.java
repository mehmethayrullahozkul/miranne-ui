package miranne.domain.usecase.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.user.User;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@RequiredArgsConstructor
@Slf4j
public class ChangePasswordUseCaseHandler extends UseCaseHandler<Void, ChangePasswordRequest> {

    private final UserService userService;
    private final PasswordEncoder passwordEncoder;

    @Override
    protected Void execute(ChangePasswordRequest input) {
        User user = userService.findById(input.userId());

        if (!passwordEncoder.matches(input.currentPassword(), user.getPasswordHash())) {
            throw new MiranneException(ErrorResponse.INVALID_CREDENTIALS);
        }

        User updatedUser = new User(
                user.getId(),
                user.getEmail(),
                passwordEncoder.encode(input.newPassword()),
                user.getFirstName(),
                user.getLastName(),
                user.getPhone(),
                user.getRole(),
                user.getAddresses(),
                user.isEnabled(),
                user.getCreatedAt(),
                Instant.now()
        );

        userService.save(updatedUser);
        return null;
    }
}
