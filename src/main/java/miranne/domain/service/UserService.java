package miranne.domain.service;

import miranne.domain.model.user.User;

import java.util.UUID;

public interface UserService {

    User findById(UUID id);

    User findByEmail(String email);

    boolean existsByEmail(String email);

    User save(User user);
}
