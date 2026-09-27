package miranne.infra.adapter.payment;

import lombok.RequiredArgsConstructor;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.payment.Payment;
import miranne.domain.port.out.PaymentPort;
import miranne.domain.service.PaymentService;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentServiceAdapter implements PaymentService {

    private final PaymentPort paymentPort;

    @Override
    public Payment findByOrderId(UUID orderId) {
        return paymentPort.findByOrderId(orderId)
                .orElseThrow(() -> new MiranneException(ErrorResponse.PAYMENT_NOT_FOUND));
    }

    @Override
    public Payment findByExternalPaymentId(String externalPaymentId) {
        return paymentPort.findByExternalPaymentId(externalPaymentId)
                .orElseThrow(() -> new MiranneException(ErrorResponse.PAYMENT_NOT_FOUND));
    }

    @Override
    public Payment save(Payment payment) {
        return paymentPort.save(payment);
    }
}
