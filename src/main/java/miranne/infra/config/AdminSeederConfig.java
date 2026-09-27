package miranne.infra.config;

import miranne.domain.model.common.UserRole;
import miranne.infra.adapter.out.persistence.entity.UserEntity;
import miranne.infra.adapter.out.persistence.repository.UserJpaRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Slf4j
@Configuration
public class AdminSeederConfig implements ApplicationRunner {

    private final UserJpaRepository userJpaRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${almira.admin.email}")
    private String adminEmail;

    @Value("${almira.admin.password}")
    private String adminPassword;

    @Value("${almira.admin.first-name:Admin}")
    private String adminFirstName;

    @Value("${almira.admin.last-name:Almira}")
    private String adminLastName;

    public AdminSeederConfig(UserJpaRepository userJpaRepository, PasswordEncoder passwordEncoder) {
        this.userJpaRepository = userJpaRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (userJpaRepository.existsByEmail(adminEmail)) {
            log.info("Admin kullanıcı zaten mevcut: {}", adminEmail);
            return;
        }

        UserEntity admin = UserEntity.builder()
                .email(adminEmail)
                .passwordHash(passwordEncoder.encode(adminPassword))
                .firstName(adminFirstName)
                .lastName(adminLastName)
                .phone("")
                .role(UserRole.ADMIN)
                .enabled(true)
                .build();

        userJpaRepository.save(admin);
        log.info("Admin kullanıcı oluşturuldu: {}", adminEmail);
    }
}
