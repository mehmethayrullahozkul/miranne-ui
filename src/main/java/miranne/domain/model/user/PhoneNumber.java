package miranne.domain.model.user;

import java.util.Objects;
import java.util.regex.Pattern;

public final class PhoneNumber {

    private static final Pattern TURKISH_PHONE_PATTERN =
            Pattern.compile("^(\\+90|0)[0-9]{10}$");

    private final String value;

    public PhoneNumber(String value) {
        if (value == null) {
            throw new IllegalArgumentException("Phone number cannot be null");
        }
        String cleaned = value.replaceAll("[\\s\\-()]", "");
        if (!TURKISH_PHONE_PATTERN.matcher(cleaned).matches()) {
            throw new IllegalArgumentException(
                    "Invalid Turkish phone number format: " + value
                            + ". Must start with +90 or 0 and contain 10-11 digits.");
        }
        this.value = cleaned;
    }

    public String getValue() {
        return value;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        PhoneNumber that = (PhoneNumber) o;
        return Objects.equals(value, that.value);
    }

    @Override
    public int hashCode() {
        return Objects.hash(value);
    }

    @Override
    public String toString() {
        return value;
    }
}
