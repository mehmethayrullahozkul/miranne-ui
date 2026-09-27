package miranne.domain.port.out;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.user.User;

import java.util.Optional;
import java.util.UUID;

/** Kullanıcı verilerinin kalıcı depolanması ve sorgulanması için çıkış portu. */
public interface UserPort {

    /** Kullanıcıyı kaydeder veya günceller. */
    User save(User user);

    /** Kullanıcıyı ID ile arar. */
    Optional<User> findById(UUID id);

    /** Kullanıcıyı e-posta adresi ile arar. */
    Optional<User> findByEmail(String email);

    /** Belirtilen e-posta adresinin kayıtlı olup olmadığını kontrol eder. */
    boolean existsByEmail(String email);

    /** Tüm kullanıcıları sayfalı olarak listeler. */
    PageResult<User> findAll(int page, int size);
}
