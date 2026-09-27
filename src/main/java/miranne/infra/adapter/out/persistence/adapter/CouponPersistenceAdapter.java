package miranne.infra.adapter.out.persistence.adapter;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.model.coupon.CouponAssignment;
import miranne.domain.port.out.CouponPort;
import miranne.infra.adapter.out.persistence.entity.CouponEntity;
import miranne.infra.adapter.out.persistence.mapper.CouponPersistenceMapper;
import miranne.infra.adapter.out.persistence.repository.CouponJpaRepository;
import miranne.infra.adapter.out.persistence.repository.CouponUsageJpaRepository;
import miranne.infra.adapter.out.persistence.repository.CouponUserAssignmentJpaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class CouponPersistenceAdapter implements CouponPort {

    private final CouponJpaRepository couponJpaRepository;
    private final CouponUsageJpaRepository couponUsageJpaRepository;
    private final CouponUserAssignmentJpaRepository couponUserAssignmentJpaRepository;
    private final CouponPersistenceMapper couponPersistenceMapper;

    @Override
    public Coupon save(Coupon coupon) {
        var entity = couponPersistenceMapper.toEntity(coupon);
        var saved = couponJpaRepository.save(entity);
        return couponPersistenceMapper.toDomain(saved);
    }

    @Override
    public Optional<Coupon> findById(UUID id) {
        return couponJpaRepository.findById(id)
                .map(couponPersistenceMapper::toDomain);
    }

    @Override
    public Optional<Coupon> findByCode(String code) {
        return couponJpaRepository.findByCode(code)
                .map(couponPersistenceMapper::toDomain);
    }

    @Override
    public int countUsageByUser(UUID couponId, UUID userId) {
        return couponUsageJpaRepository.countByCouponIdAndUserId(couponId, userId);
    }

    @Override
    public void incrementUsage(UUID couponId) {
        var entity = couponJpaRepository.findById(couponId)
                .orElseThrow(() -> new IllegalArgumentException("Coupon not found: " + couponId));
        entity.setCurrentUsageCount(entity.getCurrentUsageCount() + 1);
        couponJpaRepository.save(entity);
    }

    @Override
    public PageResult<Coupon> search(String keyword, int page, int size) {
        var pageable = PageRequest.of(page, size);
        Page<CouponEntity> result;

        if (keyword != null && !keyword.isBlank()) {
            result = couponJpaRepository.findByCodeContainingIgnoreCase(keyword, pageable);
        } else {
            result = couponJpaRepository.findAll(pageable);
        }

        return toPageResult(result);
    }

    @Override
    public void saveAssignment(CouponAssignment assignment) {
        var entity = couponPersistenceMapper.assignmentToEntity(assignment);
        couponUserAssignmentJpaRepository.save(entity);
    }

    @Override
    public void deleteAssignment(UUID couponId, UUID userId) {
        couponUserAssignmentJpaRepository.deleteByCouponIdAndUserId(couponId, userId);
    }

    @Override
    public List<CouponAssignment> findAssignments(UUID couponId) {
        return couponUserAssignmentJpaRepository.findByCouponId(couponId).stream()
                .map(couponPersistenceMapper::assignmentToDomain)
                .toList();
    }

    @Override
    public boolean isAssignedToUser(UUID couponId, UUID userId) {
        return couponUserAssignmentJpaRepository.existsByCouponIdAndUserId(couponId, userId);
    }

    private PageResult<Coupon> toPageResult(Page<CouponEntity> page) {
        return new PageResult<>(
                couponPersistenceMapper.toDomainList(page.getContent()),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages()
        );
    }
}
