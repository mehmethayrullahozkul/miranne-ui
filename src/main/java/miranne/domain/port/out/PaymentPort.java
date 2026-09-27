package miranne.domain.port.out;

import miranne.domain.model.payment.Payment;

import java.util.Optional;
import java.util.UUID;

/** Ödeme verilerinin kalıcı depolanması için çıkış portu. */
public interface PaymentPort {

    /** Ödeme kaydını oluşturur veya günceller. */
    Payment save(Payment payment);

    /** Siparişe ait ödemeyi arar. */
    Optional<Payment> findByOrderId(UUID orderId);

    /** Dış ödeme sistemi ID'si ile ödemeyi arar. */
    Optional<Payment> findByExternalPaymentId(String externalPaymentId);
}
