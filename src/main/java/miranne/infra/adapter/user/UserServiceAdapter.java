package miranne.infra.adapter.user;

import lombok.RequiredArgsConstructor;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.user.User;
import miranne.domain.port.out.UserPort;
import miranne.domain.service.UserService;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserServiceAdapter implements UserService {

    private final UserPort userPort;

    @Override
    public User findById(UUID id) {
        return userPort.findById(id)
                .orElseThrow(() -> new MiranneException(ErrorResponse.USER_NOT_FOUND));
    }

    @Override
    public User findByEmail(String email) {
        return userPort.findByEmail(email)
                .orElseThrow(() -> new MiranneException(ErrorResponse.USER_NOT_FOUND));
    }

    @Override
    public boolean existsByEmail(String email) {
        return userPort.existsByEmail(email);
    }

    @Override
    public User save(User user) {
        return userPort.save(user);
    }
}
