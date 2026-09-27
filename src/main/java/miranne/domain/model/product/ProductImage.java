package miranne.domain.model.product;

import java.util.UUID;

public final class ProductImage {

    private final UUID id;
    private final String url;
    private final String altText;
    private final int displayOrder;
    private final boolean isPrimary;

    public ProductImage(UUID id, String url, String altText, int displayOrder, boolean isPrimary) {
        this.id = id;
        this.url = url;
        this.altText = altText;
        this.displayOrder = displayOrder;
        this.isPrimary = isPrimary;
    }

    public UUID getId() {
        return id;
    }

    public String getUrl() {
        return url;
    }

    public String getAltText() {
        return altText;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }

    public boolean isPrimary() {
        return isPrimary;
    }
}
