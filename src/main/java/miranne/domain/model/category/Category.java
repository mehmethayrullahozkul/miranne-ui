package miranne.domain.model.category;

import java.time.Instant;
import java.util.UUID;

public class Category {

    private final UUID id;
    private final String name;
    private final String slug;
    private final UUID parentId;
    private final String imageUrl;
    private final int displayOrder;
    private final boolean active;
    private final Instant createdAt;
    private final Instant updatedAt;

    public Category(UUID id, String name, String slug, UUID parentId, String imageUrl,
                    int displayOrder, boolean active, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.name = name;
        this.slug = slug;
        this.parentId = parentId;
        this.imageUrl = imageUrl;
        this.displayOrder = displayOrder;
        this.active = active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public boolean isSubcategory() {
        return parentId != null;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getSlug() {
        return slug;
    }

    public UUID getParentId() {
        return parentId;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }

    public boolean isActive() {
        return active;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
