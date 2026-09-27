package miranne.domain.model.order;

import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.common.Money;
import miranne.domain.model.common.OrderStatus;
import miranne.domain.model.common.PaymentStatus;
import miranne.domain.model.user.Address;
import miranne.domain.model.user.GuestInfo;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

public class Order {

    private final UUID id;
    private final String orderNumber;
    private final UUID userId;
    private final GuestInfo guestInfo;
    private final List<OrderItem> items;
    private OrderStatus status;
    private final List<OrderStatusChange> statusHistory;
    private final Address shippingAddress;
    private final Address billingAddress;
    private final Money subtotal;
    private final Money discountAmount;
    private final Money shippingCost;
    private final Money totalAmount;
    private final UUID couponId;
    private final String couponCode;
    private final UUID paymentId;
    private final PaymentStatus paymentStatus;
    private final String cargoTrackingLink;
    private final String cargoCompany;
    private final boolean giftWrapping;
    private final String giftNote;
    private final String notes;
    private final Instant createdAt;
    private final Instant updatedAt;

    public Order(UUID id, String orderNumber, UUID userId, GuestInfo guestInfo,
                 List<OrderItem> items, OrderStatus status, List<OrderStatusChange> statusHistory,
                 Address shippingAddress, Address billingAddress,
                 Money subtotal, Money discountAmount, Money shippingCost, Money totalAmount,
                 UUID couponId, String couponCode, UUID paymentId, PaymentStatus paymentStatus,
                 String cargoTrackingLink, String cargoCompany,
                 boolean giftWrapping, String giftNote, String notes,
                 Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.orderNumber = orderNumber;
        this.userId = userId;
        this.guestInfo = guestInfo;
        this.items = items != null ? List.copyOf(items) : Collections.emptyList();
        this.status = status;
        this.statusHistory = new ArrayList<>(statusHistory != null ? statusHistory : Collections.emptyList());
        this.shippingAddress = shippingAddress;
        this.billingAddress = billingAddress;
        this.subtotal = subtotal;
        this.discountAmount = discountAmount;
        this.shippingCost = shippingCost;
        this.totalAmount = totalAmount;
        this.couponId = couponId;
        this.couponCode = couponCode;
        this.paymentId = paymentId;
        this.paymentStatus = paymentStatus;
        this.cargoTrackingLink = cargoTrackingLink;
        this.cargoCompany = cargoCompany;
        this.giftWrapping = giftWrapping;
        this.giftNote = giftNote;
        this.notes = notes;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public void transitionTo(OrderStatus newStatus, UUID changedBy, String note) {
        if (!this.status.canTransitionTo(newStatus)) {
            throw new MiranneException(ErrorResponse.INVALID_ORDER_STATUS_TRANSITION,
                    this.status.name(), newStatus.name());
        }
        OrderStatusChange change = new OrderStatusChange(
                this.status, newStatus, Instant.now(), changedBy, note);
        this.statusHistory.add(change);
        this.status = newStatus;
    }

    public boolean isGuestOrder() {
        return userId == null && guestInfo != null;
    }

    public UUID getId() {
        return id;
    }

    public String getOrderNumber() {
        return orderNumber;
    }

    public UUID getUserId() {
        return userId;
    }

    public GuestInfo getGuestInfo() {
        return guestInfo;
    }

    public List<OrderItem> getItems() {
        return items;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public List<OrderStatusChange> getStatusHistory() {
        return Collections.unmodifiableList(statusHistory);
    }

    public Address getShippingAddress() {
        return shippingAddress;
    }

    public Address getBillingAddress() {
        return billingAddress;
    }

    public Money getSubtotal() {
        return subtotal;
    }

    public Money getDiscountAmount() {
        return discountAmount;
    }

    public Money getShippingCost() {
        return shippingCost;
    }

    public Money getTotalAmount() {
        return totalAmount;
    }

    public UUID getCouponId() {
        return couponId;
    }

    public String getCouponCode() {
        return couponCode;
    }

    public UUID getPaymentId() {
        return paymentId;
    }

    public PaymentStatus getPaymentStatus() {
        return paymentStatus;
    }

    public String getCargoTrackingLink() {
        return cargoTrackingLink;
    }

    public String getCargoCompany() {
        return cargoCompany;
    }

    public boolean isGiftWrapping() {
        return giftWrapping;
    }

    public String getGiftNote() {
        return giftNote;
    }

    public String getNotes() {
        return notes;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
