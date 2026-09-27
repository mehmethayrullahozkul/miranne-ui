package miranne.infra.config.constants;

public final class CacheConstants {

    private CacheConstants() {
    }

    public static final String PRODUCT_CACHE_PREFIX = "product:";
    public static final String CATEGORY_CACHE_PREFIX = "categories:";
    public static final String CART_CACHE_PREFIX = "cart:";

    public static final long PRODUCT_TTL_SECONDS = 300;
    public static final long CATEGORY_TTL_SECONDS = 600;
    public static final long CART_TTL_SECONDS = 120;
}
