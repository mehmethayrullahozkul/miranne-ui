package miranne.domain.model.order;

import miranne.domain.model.common.Money;

import java.util.UUID;

public final class OrderItem {

    private final UUID productId;
    private final String productName;
    private final Money unitPrice;
    private final int quantity;

    public OrderItem(UUID productId, String productName, Money unitPrice, int quantity) {
        this.productId = productId;
        this.productName = productName;
        this.unitPrice = unitPrice;
        this.quantity = quantity;
    }

    public Money getSubtotal() {
        return unitPrice.multiply(quantity);
    }

    public UUID getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public Money getUnitPrice() {
        return unitPrice;
    }

    public int getQuantity() {
        return quantity;
    }
}
