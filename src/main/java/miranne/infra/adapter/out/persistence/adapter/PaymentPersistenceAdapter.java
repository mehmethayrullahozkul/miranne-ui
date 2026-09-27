package miranne.infra.adapter.out.persistence.adapter;

import miranne.domain.model.payment.Payment;
import miranne.domain.port.out.PaymentPort;
import miranne.infra.adapter.out.persistence.mapper.PaymentPersistenceMapper;
import miranne.infra.adapter.out.persistence.repository.PaymentJpaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentPersistenceAdapter implements PaymentPort {

    private final PaymentJpaRepository paymentJpaRepository;
    private final PaymentPersistenceMapper paymentPersistenceMapper;

    @Override
    public Payment save(Payment payment) {
        var entity = paymentPersistenceMapper.toEntity(payment);
        var saved = paymentJpaRepository.save(entity);
        return paymentPersistenceMapper.toDomain(saved);
    }

    @Override
    public Optional<Payment> findByOrderId(UUID orderId) {
        return paymentJpaRepository.findByOrderId(orderId)
                .map(paymentPersistenceMapper::toDomain);
    }

    @Override
    public Optional<Payment> findByExternalPaymentId(String externalPaymentId) {
        return paymentJpaRepository.findByExternalPaymentId(externalPaymentId)
                .map(paymentPersistenceMapper::toDomain);
    }
}
