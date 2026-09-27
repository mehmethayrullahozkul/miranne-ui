package miranne.domain.usecase.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.user.PhoneNumber;
import miranne.domain.model.user.User;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@RequiredArgsConstructor
@Slf4j
public class UpdateUserProfileUseCaseHandler extends UseCaseHandler<User, UpdateUserProfileRequest> {

    private final UserService userService;

    @Override
    protected User execute(UpdateUserProfileRequest input) {
        User user = userService.findById(input.userId());
        PhoneNumber phoneVO = new PhoneNumber(input.phone());

        User updatedUser = new User(
                user.getId(),
                user.getEmail(),
                user.getPasswordHash(),
                input.firstName(),
                input.lastName(),
                phoneVO,
                user.getRole(),
                user.getAddresses(),
                user.isEnabled(),
                user.getCreatedAt(),
                Instant.now()
        );

        return userService.save(updatedUser);
    }
}
