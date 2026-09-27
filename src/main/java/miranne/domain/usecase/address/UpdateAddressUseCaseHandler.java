package miranne.domain.usecase.address;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.user.Address;
import miranne.domain.model.user.User;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class UpdateAddressUseCaseHandler extends UseCaseHandler<Address, UpdateAddressRequest> {

    private final UserService userService;

    @Override
    protected Address execute(UpdateAddressRequest input) {
        User user = userService.findById(input.userId());

        user.getAddresses().stream()
                .filter(a -> a.getId().equals(input.addressId()))
                .findFirst()
                .orElseThrow(() -> new MiranneException(ErrorResponse.ADDRESS_NOT_FOUND));

        Address updatedAddress = new Address(
                input.addressId(),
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

        user.removeAddress(input.addressId());
        user.addAddress(updatedAddress);

        if (input.isDefault()) {
            user.setDefaultAddress(input.addressId());
        }

        userService.save(user);

        return updatedAddress;
    }
}
