package miranne.infra.adapter.out.persistence.mapper;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import javax.annotation.processing.Generated;
import miranne.domain.model.common.CouponAssignmentType;
import miranne.domain.model.common.CouponConditionType;
import miranne.domain.model.common.DiscountType;
import miranne.domain.model.common.Money;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.model.coupon.CouponAssignment;
import miranne.domain.model.coupon.CouponCondition;
import miranne.infra.adapter.out.persistence.entity.CouponConditionEntity;
import miranne.infra.adapter.out.persistence.entity.CouponEntity;
import miranne.infra.adapter.out.persistence.entity.CouponUserAssignmentEntity;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-09-27T16:05:51+0300",
    comments = "version: 1.6.3, compiler: javac, environment: Java 25.0.1 (Oracle Corporation)"
)
@Component
public class CouponPersistenceMapperImpl implements CouponPersistenceMapper {

    @Override
    public Coupon toDomain(CouponEntity entity) {
        if ( entity == null ) {
            return null;
        }

        Money maxDiscountAmount = null;
        List<CouponCondition> conditions = null;
        UUID id = null;
        String code = null;
        String description = null;
        DiscountType discountType = null;
        BigDecimal discountValue = null;
        CouponAssignmentType assignmentType = null;
        int maxTotalUsage = 0;
        int currentUsageCount = 0;
        int maxUsagePerUser = 0;
        Instant validFrom = null;
        Instant validUntil = null;
        boolean active = false;
        Instant createdAt = null;

        maxDiscountAmount = bigDecimalToMoney( entity.getMaxDiscountAmount() );
        conditions = couponConditionEntityListToCouponConditionList( entity.getConditions() );
        id = entity.getId();
        code = entity.getCode();
        description = entity.getDescription();
        discountType = entity.getDiscountType();
        discountValue = entity.getDiscountValue();
        assignmentType = entity.getAssignmentType();
        maxTotalUsage = entity.getMaxTotalUsage();
        currentUsageCount = entity.getCurrentUsageCount();
        maxUsagePerUser = entity.getMaxUsagePerUser();
        validFrom = entity.getValidFrom();
        validUntil = entity.getValidUntil();
        active = entity.isActive();
        createdAt = entity.getCreatedAt();

        Coupon coupon = new Coupon( id, code, description, discountType, discountValue, maxDiscountAmount, assignmentType, conditions, maxTotalUsage, currentUsageCount, maxUsagePerUser, validFrom, validUntil, active, createdAt );

        return coupon;
    }

    @Override
    public CouponEntity toEntity(Coupon coupon) {
        if ( coupon == null ) {
            return null;
        }

        CouponEntity.CouponEntityBuilder couponEntity = CouponEntity.builder();

        couponEntity.maxDiscountAmount( moneyToBigDecimal( coupon.getMaxDiscountAmount() ) );
        couponEntity.id( coupon.getId() );
        couponEntity.code( coupon.getCode() );
        couponEntity.description( coupon.getDescription() );
        couponEntity.discountType( coupon.getDiscountType() );
        couponEntity.discountValue( coupon.getDiscountValue() );
        couponEntity.assignmentType( coupon.getAssignmentType() );
        couponEntity.maxTotalUsage( coupon.getMaxTotalUsage() );
        couponEntity.currentUsageCount( coupon.getCurrentUsageCount() );
        couponEntity.maxUsagePerUser( coupon.getMaxUsagePerUser() );
        couponEntity.validFrom( coupon.getValidFrom() );
        couponEntity.validUntil( coupon.getValidUntil() );
        couponEntity.active( coupon.isActive() );
        couponEntity.createdAt( coupon.getCreatedAt() );
        couponEntity.conditions( couponConditionListToCouponConditionEntityList( coupon.getConditions() ) );

        CouponEntity couponEntityResult = couponEntity.build();

        setCouponBackReference( couponEntityResult );

        return couponEntityResult;
    }

    @Override
    public List<Coupon> toDomainList(List<CouponEntity> entities) {
        if ( entities == null ) {
            return null;
        }

        List<Coupon> list = new ArrayList<Coupon>( entities.size() );
        for ( CouponEntity couponEntity : entities ) {
            list.add( toDomain( couponEntity ) );
        }

        return list;
    }

    @Override
    public CouponConditionEntity conditionToEntity(CouponCondition condition) {
        if ( condition == null ) {
            return null;
        }

        CouponConditionEntity.CouponConditionEntityBuilder couponConditionEntity = CouponConditionEntity.builder();

        couponConditionEntity.type( condition.getType() );
        couponConditionEntity.value( condition.getValue() );

        return couponConditionEntity.build();
    }

    @Override
    public CouponCondition conditionToDomain(CouponConditionEntity entity) {
        if ( entity == null ) {
            return null;
        }

        CouponConditionType type = null;
        String value = null;

        type = entity.getType();
        value = entity.getValue();

        CouponCondition couponCondition = new CouponCondition( type, value );

        return couponCondition;
    }

    @Override
    public CouponAssignment assignmentToDomain(CouponUserAssignmentEntity entity) {
        if ( entity == null ) {
            return null;
        }

        UUID couponId = null;
        UUID userId = null;
        Instant assignedAt = null;
        UUID assignedBy = null;

        couponId = entity.getCouponId();
        userId = entity.getUserId();
        assignedAt = entity.getAssignedAt();
        assignedBy = entity.getAssignedBy();

        CouponAssignment couponAssignment = new CouponAssignment( couponId, userId, assignedAt, assignedBy );

        return couponAssignment;
    }

    @Override
    public CouponUserAssignmentEntity assignmentToEntity(CouponAssignment assignment) {
        if ( assignment == null ) {
            return null;
        }

        CouponUserAssignmentEntity.CouponUserAssignmentEntityBuilder couponUserAssignmentEntity = CouponUserAssignmentEntity.builder();

        couponUserAssignmentEntity.couponId( assignment.getCouponId() );
        couponUserAssignmentEntity.userId( assignment.getUserId() );
        couponUserAssignmentEntity.assignedAt( assignment.getAssignedAt() );
        couponUserAssignmentEntity.assignedBy( assignment.getAssignedBy() );

        return couponUserAssignmentEntity.build();
    }

    protected List<CouponCondition> couponConditionEntityListToCouponConditionList(List<CouponConditionEntity> list) {
        if ( list == null ) {
            return null;
        }

        List<CouponCondition> list1 = new ArrayList<CouponCondition>( list.size() );
        for ( CouponConditionEntity couponConditionEntity : list ) {
            list1.add( conditionToDomain( couponConditionEntity ) );
        }

        return list1;
    }

    protected List<CouponConditionEntity> couponConditionListToCouponConditionEntityList(List<CouponCondition> list) {
        if ( list == null ) {
            return null;
        }

        List<CouponConditionEntity> list1 = new ArrayList<CouponConditionEntity>( list.size() );
        for ( CouponCondition couponCondition : list ) {
            list1.add( conditionToEntity( couponCondition ) );
        }

        return list1;
    }
}
