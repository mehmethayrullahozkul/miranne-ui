package miranne.infra.adapter.out.persistence.mapper;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import javax.annotation.processing.Generated;
import miranne.domain.model.common.Currency;
import miranne.domain.model.common.Money;
import miranne.domain.model.common.PaymentStatus;
import miranne.domain.model.payment.Payment;
import miranne.infra.adapter.out.persistence.entity.PaymentEntity;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-09-27T16:05:51+0300",
    comments = "version: 1.6.3, compiler: javac, environment: Java 25.0.1 (Oracle Corporation)"
)
@Component
public class PaymentPersistenceMapperImpl implements PaymentPersistenceMapper {

    @Override
    public Payment toDomain(PaymentEntity entity) {
        if ( entity == null ) {
            return null;
        }

        Money amount = null;
        UUID id = null;
        UUID orderId = null;
        String externalPaymentId = null;
        PaymentStatus status = null;
        String paymentMethod = null;
        Instant paidAt = null;
        String rawProviderResponse = null;
        Instant createdAt = null;

        amount = toMoney( entity );
        id = entity.getId();
        orderId = entity.getOrderId();
        externalPaymentId = entity.getExternalPaymentId();
        status = entity.getStatus();
        paymentMethod = entity.getPaymentMethod();
        paidAt = entity.getPaidAt();
        rawProviderResponse = entity.getRawProviderResponse();
        createdAt = entity.getCreatedAt();

        Payment payment = new Payment( id, orderId, externalPaymentId, amount, status, paymentMethod, paidAt, rawProviderResponse, createdAt );

        return payment;
    }

    @Override
    public PaymentEntity toEntity(Payment domain) {
        if ( domain == null ) {
            return null;
        }

        PaymentEntity.PaymentEntityBuilder paymentEntity = PaymentEntity.builder();

        paymentEntity.amount( domainAmountAmount( domain ) );
        Currency currency = domainAmountCurrency( domain );
        if ( currency != null ) {
            paymentEntity.currency( currency.name() );
        }
        paymentEntity.id( domain.getId() );
        paymentEntity.orderId( domain.getOrderId() );
        paymentEntity.externalPaymentId( domain.getExternalPaymentId() );
        paymentEntity.status( domain.getStatus() );
        paymentEntity.paymentMethod( domain.getPaymentMethod() );
        paymentEntity.paidAt( domain.getPaidAt() );
        paymentEntity.rawProviderResponse( domain.getRawProviderResponse() );
        paymentEntity.createdAt( domain.getCreatedAt() );

        return paymentEntity.build();
    }

    private BigDecimal domainAmountAmount(Payment payment) {
        Money amount = payment.getAmount();
        if ( amount == null ) {
            return null;
        }
        return amount.getAmount();
    }

    private Currency domainAmountCurrency(Payment payment) {
        Money amount = payment.getAmount();
        if ( amount == null ) {
            return null;
        }
        return amount.getCurrency();
    }
}
