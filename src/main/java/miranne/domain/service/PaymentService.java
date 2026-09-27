package miranne.domain.service;

import miranne.domain.model.payment.Payment;

import java.util.UUID;

public interface PaymentService {
    Payment findByOrderId(UUID orderId);
    Payment findByExternalPaymentId(String externalPaymentId);
    Payment save(Payment payment);
}
