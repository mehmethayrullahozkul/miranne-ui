package miranne.infra.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.exception.ErrorDetail;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.config.RateLimitProperties;
import miranne.infra.config.RateLimitProperties.TierConfig;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RequiredArgsConstructor
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int RATE_LIMIT_CODE = 1090;

    private final RateLimitProperties properties;
    private final ObjectMapper objectMapper;

    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String path = request.getRequestURI();
        String method = request.getMethod();

        if (isSwaggerPath(path)) {
            filterChain.doFilter(request, response);
            return;
        }

        RateLimitTier tier = resolveTier(path, method);
        String bucketKey = resolveBucketKey(tier, request);
        TierConfig config = getTierConfig(tier);

        Bucket bucket = buckets.computeIfAbsent(bucketKey,
                k -> createBucket(config));

        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);

        if (probe.isConsumed()) {
            response.setHeader("X-Rate-Limit-Remaining", String.valueOf(probe.getRemainingTokens()));
            filterChain.doFilter(request, response);
        } else {
            long retryAfterSeconds = probe.getNanosToWaitForRefill() / 1_000_000_000 + 1;
            log.warn("Rate limit aşıldı: tier={}, key={}, retryAfter={}s", tier, bucketKey, retryAfterSeconds);
            writeRateLimitResponse(response, retryAfterSeconds);
        }
    }

    private RateLimitTier resolveTier(String path, String method) {
        if (path.startsWith("/api/v1/auth/")) {
            return RateLimitTier.AUTH;
        }
        if (path.contains("/images/upload") || path.contains("/images/reorder")) {
            return RateLimitTier.UPLOAD;
        }
        if (path.startsWith("/api/v1/admin/")) {
            return RateLimitTier.ADMIN;
        }
        if ("GET".equalsIgnoreCase(method) &&
                (path.startsWith("/api/v1/products") || path.startsWith("/api/v1/categories"))) {
            return RateLimitTier.PUBLIC;
        }
        return RateLimitTier.API;
    }

    private String resolveBucketKey(RateLimitTier tier, HttpServletRequest request) {
        String identity;
        if (tier == RateLimitTier.AUTH || tier == RateLimitTier.PUBLIC) {
            identity = getClientIp(request);
        } else {
            identity = extractUserId(request);
            if (identity == null) {
                identity = getClientIp(request);
            }
        }
        return tier.name() + ":" + identity;
    }

    private String extractUserId(HttpServletRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof Jwt jwt) {
            String userId = jwt.getClaimAsString("user_id");
            if (userId != null) return userId;
            return jwt.getSubject();
        }
        return null;
    }

    private String getClientIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            return xff.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private TierConfig getTierConfig(RateLimitTier tier) {
        return switch (tier) {
            case AUTH -> properties.getAuth();
            case PUBLIC -> properties.getPublicApi();
            case ADMIN -> properties.getAdmin();
            case UPLOAD -> properties.getUpload();
            case API -> properties.getApi();
        };
    }

    private Bucket createBucket(TierConfig config) {
        return Bucket.builder()
                .addLimit(Bandwidth.builder()
                        .capacity(config.getRequests())
                        .refillGreedy(config.getRequests(), Duration.ofSeconds(config.getDurationSeconds()))
                        .build())
                .build();
    }

    private void writeRateLimitResponse(HttpServletResponse response, long retryAfterSeconds) throws IOException {
        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setHeader("Retry-After", String.valueOf(retryAfterSeconds));

        ApiResponse<Void> body = ApiResponse.error(
                new ErrorDetail(RATE_LIMIT_CODE, "Çok fazla istek gönderildi. " + retryAfterSeconds + " saniye sonra tekrar deneyin."));

        objectMapper.writeValue(response.getWriter(), body);
    }

    private boolean isSwaggerPath(String path) {
        return path.startsWith("/swagger-ui") || path.startsWith("/v3/api-docs");
    }

    private enum RateLimitTier {
        AUTH, PUBLIC, API, ADMIN, UPLOAD
    }
}
