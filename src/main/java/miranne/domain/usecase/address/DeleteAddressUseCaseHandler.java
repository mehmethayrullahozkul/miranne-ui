package miranne.domain.usecase.address;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.user.User;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class DeleteAddressUseCaseHandler extends UseCaseHandler<Void, DeleteAddressRequest> {

    private final UserService userService;

    @Override
    protected Void execute(DeleteAddressRequest input) {
        User user = userService.findById(input.userId());

        boolean addressExists = user.getAddresses().stream()
                .anyMatch(a -> a.getId().equals(input.addressId()));

        if (!addressExists) {
            throw new MiranneException(ErrorResponse.ADDRESS_NOT_FOUND);
        }

        user.removeAddress(input.addressId());
        userService.save(user);

        return null;
    }
}
