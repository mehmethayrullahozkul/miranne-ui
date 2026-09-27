package miranne.domain.model.cart;

import miranne.domain.model.common.Money;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public class Cart {

    private final UUID id;
    private final UUID userId;
    private final List<CartItem> items;
    private final Instant createdAt;
    private final Instant updatedAt;

    public Cart(UUID id, UUID userId, List<CartItem> items, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.userId = userId;
        this.items = new ArrayList<>(items != null ? items : Collections.emptyList());
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void addItem(CartItem newItem) {
        Optional<CartItem> existing = items.stream()
                .filter(item -> item.getProductId().equals(newItem.getProductId()))
                .findFirst();

        if (existing.isPresent()) {
            existing.get().setQuantity(existing.get().getQuantity() + newItem.getQuantity());
        } else {
            items.add(newItem);
        }
    }

    public void removeItem(UUID productId) {
        items.removeIf(item -> item.getProductId().equals(productId));
    }

    public void updateQuantity(UUID productId, int quantity) {
        items.stream()
                .filter(item -> item.getProductId().equals(productId))
                .findFirst()
                .ifPresent(item -> item.setQuantity(quantity));
    }

    public void clear() {
        items.clear();
    }

    public Money getTotalAmount() {
        return items.stream()
                .map(CartItem::getSubtotal)
                .reduce(Money.zero(), Money::add);
    }

    public int getItemCount() {
        return items.stream()
                .mapToInt(CartItem::getQuantity)
                .sum();
    }

    public boolean isEmpty() {
        return items.isEmpty();
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public List<CartItem> getItems() {
        return Collections.unmodifiableList(items);
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
