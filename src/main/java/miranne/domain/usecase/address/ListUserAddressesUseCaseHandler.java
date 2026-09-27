package miranne.domain.usecase.address;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.user.Address;
import miranne.domain.model.user.User;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ListUserAddressesUseCaseHandler extends UseCaseHandler<List<Address>, ListUserAddressesRequest> {

    private final UserService userService;

    @Override
    @Transactional(readOnly = true)
    public List<Address> handle(ListUserAddressesRequest request) {
        return execute(request);
    }

    @Override
    protected List<Address> execute(ListUserAddressesRequest request) {
        User user = userService.findById(request.userId());
        return user.getAddresses();
    }
}
