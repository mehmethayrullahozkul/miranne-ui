package miranne.infra.adapter.out.persistence.adapter;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.user.User;
import miranne.domain.port.out.UserPort;
import miranne.infra.adapter.out.persistence.mapper.UserPersistenceMapper;
import miranne.infra.adapter.out.persistence.repository.UserJpaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class UserPersistenceAdapter implements UserPort {

    private final UserJpaRepository userJpaRepository;
    private final UserPersistenceMapper userPersistenceMapper;

    @Override
    public User save(User user) {
        var entity = userPersistenceMapper.toEntity(user);
        var saved = userJpaRepository.save(entity);
        return userPersistenceMapper.toDomain(saved);
    }

    @Override
    public Optional<User> findById(UUID id) {
        return userJpaRepository.findById(id)
                .map(userPersistenceMapper::toDomain);
    }

    @Override
    public Optional<User> findByEmail(String email) {
        return userJpaRepository.findByEmail(email)
                .map(userPersistenceMapper::toDomain);
    }

    @Override
    public boolean existsByEmail(String email) {
        return userJpaRepository.existsByEmail(email);
    }

    @Override
    public PageResult<User> findAll(int page, int size) {
        var pageResult = userJpaRepository.findAll(PageRequest.of(page, size));
        var users = pageResult.getContent().stream()
                .map(userPersistenceMapper::toDomain)
                .toList();
        return new PageResult<>(
                users,
                pageResult.getNumber(),
                pageResult.getSize(),
                pageResult.getTotalElements(),
                pageResult.getTotalPages()
        );
    }
}
