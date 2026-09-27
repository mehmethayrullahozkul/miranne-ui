package miranne.infra.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Getter
@Setter
@Configuration
@ConfigurationProperties(prefix = "almira.rate-limit")
public class RateLimitProperties {

    private TierConfig auth = new TierConfig(5, 60);
    private TierConfig publicApi = new TierConfig(120, 60);
    private TierConfig api = new TierConfig(60, 60);
    private TierConfig admin = new TierConfig(30, 60);
    private TierConfig upload = new TierConfig(10, 60);

    @Getter
    @Setter
    public static class TierConfig {
        private int requests;
        private int durationSeconds;

        public TierConfig() {}

        public TierConfig(int requests, int durationSeconds) {
            this.requests = requests;
            this.durationSeconds = durationSeconds;
        }
    }
}
