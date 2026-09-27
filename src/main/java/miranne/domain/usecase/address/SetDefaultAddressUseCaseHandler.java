package miranne.domain.usecase.address;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.user.User;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class SetDefaultAddressUseCaseHandler extends UseCaseHandler<Void, SetDefaultAddressRequest> {

    private final UserService userService;

    @Override
    protected Void execute(SetDefaultAddressRequest input) {
        User user = userService.findById(input.userId());

        user.setDefaultAddress(input.addressId());
        userService.save(user);

        return null;
    }
}
