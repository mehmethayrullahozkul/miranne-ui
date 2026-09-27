package miranne.domain.port.out;

import java.util.Optional;

/** Önbellek okuma, yazma ve silme işlemleri için çıkış portu. */
public interface CachePort {

    /** Önbellekten değeri anahtar ile okur. */
    <T> Optional<T> get(String key, Class<T> type);

    /** Değeri belirtilen TTL süresiyle önbelleğe yazar. */
    void put(String key, Object value, long ttlSeconds);

    /** Belirtilen anahtarı önbellekten siler. */
    void evict(String key);

    /** Belirtilen ön ek ile başlayan tüm anahtarları önbellekten siler. */
    void evictByPrefix(String prefix);
}
