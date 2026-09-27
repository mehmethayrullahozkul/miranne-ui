package miranne.domain.usecase.address;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.user.Address;
import miranne.domain.model.user.User;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AddAddressUseCaseHandler extends UseCaseHandler<Address, AddAddressRequest> {

    private final UserService userService;

    @Override
    protected Address execute(AddAddressRequest input) {
        User user = userService.findById(input.userId());

        Address address = new Address(
                UUID.randomUUID(),
                input.title(),
                input.fullName(),
                input.phone(),
                input.city(),
                input.district(),
                input.neighborhood(),
                input.addressLine(),
                input.postalCode(),
                input.isDefault()
        );

        user.addAddress(address);

        if (input.isDefault()) {
            user.setDefaultAddress(address.getId());
        }

        userService.save(user);

        return address;
    }
}
