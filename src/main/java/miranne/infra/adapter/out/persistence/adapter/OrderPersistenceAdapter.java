package miranne.infra.adapter.out.persistence.adapter;

import miranne.domain.model.common.OrderStatus;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.order.Order;
import miranne.domain.port.out.OrderPort;
import miranne.infra.adapter.out.persistence.entity.OrderEntity;
import miranne.infra.adapter.out.persistence.mapper.OrderPersistenceMapper;
import miranne.infra.adapter.out.persistence.repository.OrderJpaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderPersistenceAdapter implements OrderPort {

    private final OrderJpaRepository orderJpaRepository;
    private final OrderPersistenceMapper orderPersistenceMapper;

    @Override
    public Order save(Order order) {
        var entity = orderPersistenceMapper.toEntity(order);
        var saved = orderJpaRepository.save(entity);
        return orderPersistenceMapper.toDomain(saved);
    }

    @Override
    public Optional<Order> findById(UUID id) {
        return orderJpaRepository.findById(id)
                .map(orderPersistenceMapper::toDomain);
    }

    @Override
    public Optional<Order> findByOrderNumber(String orderNumber) {
        return orderJpaRepository.findByOrderNumber(orderNumber)
                .map(orderPersistenceMapper::toDomain);
    }

    @Override
    public PageResult<Order> findByUserId(UUID userId, int page, int size) {
        var pageable = PageRequest.of(page, size);
        Page<OrderEntity> result = orderJpaRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return toPageResult(result);
    }

    @Override
    public PageResult<Order> search(String keyword, OrderStatus status, int page, int size) {
        var pageable = PageRequest.of(page, size);
        String statusStr = status != null ? status.name() : null;
        Page<OrderEntity> result = orderJpaRepository.search(keyword, statusStr, pageable);
        return toPageResult(result);
    }

    @Override
    public long countByUserId(UUID userId) {
        return orderJpaRepository.countByUserId(userId);
    }

    @Override
    public String generateOrderNumber() {
        long sequence = orderJpaRepository.getDailySequence() + 1;
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        return String.format("ALM-%s-%04d", datePart, sequence);
    }

    private PageResult<Order> toPageResult(Page<OrderEntity> page) {
        return new PageResult<>(
                page.getContent().stream()
                        .map(orderPersistenceMapper::toDomain)
                        .toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages()
        );
    }
}
