package miranne.domain.model.payment;

import miranne.domain.model.common.Money;
import miranne.domain.model.common.PaymentStatus;

import java.time.Instant;
import java.util.UUID;

public class Payment {

    private final UUID id;
    private final UUID orderId;
    private final String externalPaymentId;
    private final Money amount;
    private final PaymentStatus status;
    private final String paymentMethod;
    private final Instant paidAt;
    private final String rawProviderResponse;
    private final Instant createdAt;

    public Payment(UUID id, UUID orderId, String externalPaymentId, Money amount,
                   PaymentStatus status, String paymentMethod, Instant paidAt,
                   String rawProviderResponse, Instant createdAt) {
        this.id = id;
        this.orderId = orderId;
        this.externalPaymentId = externalPaymentId;
        this.amount = amount;
        this.status = status;
        this.paymentMethod = paymentMethod;
        this.paidAt = paidAt;
        this.rawProviderResponse = rawProviderResponse;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public UUID getOrderId() {
        return orderId;
    }

    public String getExternalPaymentId() {
        return externalPaymentId;
    }

    public Money getAmount() {
        return amount;
    }

    public PaymentStatus getStatus() {
        return status;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public Instant getPaidAt() {
        return paidAt;
    }

    public String getRawProviderResponse() {
        return rawProviderResponse;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
