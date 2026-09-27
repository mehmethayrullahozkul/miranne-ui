package miranne.domain.exception;

/**
 * Tüm iş kuralı hatalarını tanımlayan enum.
 * Her değer: benzersiz hata kodu, HTTP durum kodu ve i18n mesaj anahtarı taşır.
 */
public enum ErrorResponse {

    // Kullanıcı hataları: 1000-1009
    USER_NOT_FOUND(1000, 404, "error.user.not-found"),
    USER_ALREADY_EXISTS(1001, 409, "error.user.already-exists"),
    INVALID_CREDENTIALS(1002, 401, "error.user.invalid-credentials"),
    ADDRESS_NOT_FOUND(1003, 404, "error.address.not-found"),

    // Ürün hataları: 1010-1019
    PRODUCT_NOT_FOUND(1010, 404, "error.product.not-found"),
    INSUFFICIENT_STOCK(1011, 400, "error.product.insufficient-stock"),

    // Kategori hataları: 1020-1029
    CATEGORY_NOT_FOUND(1020, 404, "error.category.not-found"),
    CATEGORY_HAS_PRODUCTS(1021, 409, "error.category.has-products"),
    CATEGORY_HAS_SUBCATEGORIES(1022, 409, "error.category.has-subcategories"),
    INVALID_CATEGORY_DEPTH(1023, 400, "error.category.invalid-depth"),

    // Sipariş hataları: 1030-1039
    ORDER_NOT_FOUND(1030, 404, "error.order.not-found"),
    INVALID_ORDER_STATUS_TRANSITION(1031, 400, "error.order.invalid-status-transition"),
    EMPTY_CART(1032, 400, "error.order.empty-cart"),

    // Kupon hataları: 1040-1049
    COUPON_NOT_FOUND(1040, 404, "error.coupon.not-found"),
    COUPON_EXPIRED(1041, 400, "error.coupon.expired"),
    COUPON_CONDITION_NOT_MET(1042, 400, "error.coupon.condition-not-met"),
    COUPON_USAGE_LIMIT_EXCEEDED(1043, 400, "error.coupon.usage-limit-exceeded"),
    COUPON_NOT_ASSIGNED(1044, 400, "error.coupon.not-assigned"),
    COUPON_INACTIVE(1045, 400, "error.coupon.inactive"),

    // Ödeme hataları: 1050-1059
    PAYMENT_FAILED(1050, 400, "error.payment.failed"),
    PAYMENT_NOT_FOUND(1051, 404, "error.payment.not-found"),

    // Dosya hataları: 1060-1069
    FILE_UPLOAD_FAILED(1060, 500, "error.file.upload-failed"),

    // Favori hataları: 1070-1079
    FAVORITE_ALREADY_EXISTS(1070, 409, "error.favorite.already-exists"),
    FAVORITE_NOT_FOUND(1071, 404, "error.favorite.not-found"),

    // Validasyon ve sistem hataları: 1080+
    VALIDATION_ERROR(1080, 400, "error.validation"),
    INVALID_ARGUMENT(1081, 400, "error.invalid-argument"),
    RATE_LIMIT_EXCEEDED(1090, 429, "error.rate-limit-exceeded"),
    INTERNAL_ERROR(1099, 500, "error.internal");

    private final int code;
    private final int httpStatus;
    private final String messageKey;

    ErrorResponse(int code, int httpStatus, String messageKey) {
        this.code = code;
        this.httpStatus = httpStatus;
        this.messageKey = messageKey;
    }

    public int getCode() {
        return code;
    }

    public int getHttpStatus() {
        return httpStatus;
    }

    public String getMessageKey() {
        return messageKey;
    }
}
