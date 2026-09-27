package miranne.infra.adapter.out.persistence.mapper;

import miranne.domain.model.common.Money;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.model.coupon.CouponAssignment;
import miranne.domain.model.coupon.CouponCondition;
import miranne.infra.adapter.out.persistence.entity.CouponConditionEntity;
import miranne.infra.adapter.out.persistence.entity.CouponEntity;
import miranne.infra.adapter.out.persistence.entity.CouponUserAssignmentEntity;
import org.mapstruct.*;

import java.math.BigDecimal;
import java.util.List;

@Mapper(componentModel = "spring")
public interface CouponPersistenceMapper {

    @Mapping(source = "maxDiscountAmount", target = "maxDiscountAmount", qualifiedByName = "bigDecimalToMoney")
    Coupon toDomain(CouponEntity entity);

    @Mapping(source = "maxDiscountAmount", target = "maxDiscountAmount", qualifiedByName = "moneyToBigDecimal")
    CouponEntity toEntity(Coupon coupon);

    List<Coupon> toDomainList(List<CouponEntity> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "coupon", ignore = true)
    CouponConditionEntity conditionToEntity(CouponCondition condition);

    CouponCondition conditionToDomain(CouponConditionEntity entity);

    CouponAssignment assignmentToDomain(CouponUserAssignmentEntity entity);

    CouponUserAssignmentEntity assignmentToEntity(CouponAssignment assignment);

    @Named("bigDecimalToMoney")
    default Money bigDecimalToMoney(BigDecimal value) {
        return value != null ? Money.of(value) : null;
    }

    @Named("moneyToBigDecimal")
    default BigDecimal moneyToBigDecimal(Money money) {
        return money != null ? money.getAmount() : null;
    }

    @AfterMapping
    default void setCouponBackReference(@MappingTarget CouponEntity entity) {
        if (entity.getConditions() != null) {
            entity.getConditions().forEach(condition -> condition.setCoupon(entity));
        }
    }
}
