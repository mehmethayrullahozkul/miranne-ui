package miranne.infra.adapter.out.persistence.mapper;

import miranne.domain.model.common.Currency;
import miranne.domain.model.common.Money;
import miranne.domain.model.payment.Payment;
import miranne.infra.adapter.out.persistence.entity.PaymentEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

@Mapper(componentModel = "spring")
public interface PaymentPersistenceMapper {

    @Mapping(target = "amount", source = ".", qualifiedByName = "toMoney")
    Payment toDomain(PaymentEntity entity);

    @Mapping(target = "amount", source = "amount.amount")
    @Mapping(target = "currency", source = "amount.currency")
    PaymentEntity toEntity(Payment domain);

    @Named("toMoney")
    default Money toMoney(PaymentEntity entity) {
        return Money.of(entity.getAmount(), Currency.valueOf(entity.getCurrency()));
    }
}
