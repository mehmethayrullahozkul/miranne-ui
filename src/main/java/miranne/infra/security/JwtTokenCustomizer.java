package miranne.infra.security;

import miranne.infra.adapter.out.persistence.repository.UserJpaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.server.authorization.token.JwtEncodingContext;
import org.springframework.security.oauth2.server.authorization.token.OAuth2TokenCustomizer;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class JwtTokenCustomizer implements OAuth2TokenCustomizer<JwtEncodingContext> {

    private final UserJpaRepository userJpaRepository;

    @Override
    public void customize(JwtEncodingContext context) {
        String email = context.getPrincipal().getName();
        userJpaRepository.findByEmail(email).ifPresent(user -> {
            context.getClaims().claim("user_id", user.getId().toString());
            context.getClaims().claim("roles", java.util.List.of(user.getRole().name()));
            context.getClaims().claim("email", user.getEmail());
        });
    }
}
