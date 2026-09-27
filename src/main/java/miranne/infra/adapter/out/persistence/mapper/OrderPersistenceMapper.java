package miranne.infra.adapter.out.persistence.mapper;

import miranne.domain.model.common.Currency;
import miranne.domain.model.common.Money;
import miranne.domain.model.common.OrderStatus;
import miranne.domain.model.order.Order;
import miranne.domain.model.order.OrderItem;
import miranne.domain.model.order.OrderStatusChange;
import miranne.domain.model.user.Address;
import miranne.domain.model.user.Email;
import miranne.domain.model.user.GuestInfo;
import miranne.domain.model.user.PhoneNumber;
import miranne.infra.adapter.out.persistence.entity.OrderEntity;
import miranne.infra.adapter.out.persistence.entity.OrderItemEntity;
import miranne.infra.adapter.out.persistence.entity.OrderStatusHistoryEntity;
import org.mapstruct.Mapper;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface OrderPersistenceMapper {

    default Order toDomain(OrderEntity entity) {
        if (entity == null) {
            return null;
        }

        Currency currency = Currency.valueOf(entity.getCurrency());

        Address shippingAddress = new Address(
                null, null,
                entity.getShipFullName(),
                entity.getShipPhone(),
                entity.getShipCity(),
                entity.getShipDistrict(),
                entity.getShipNeighborhood(),
                entity.getShipAddressLine(),
                entity.getShipPostalCode(),
                false
        );

        Address billingAddress = entity.getBillFullName() != null ? new Address(
                null, null,
                entity.getBillFullName(),
                entity.getBillPhone(),
                entity.getBillCity(),
                entity.getBillDistrict(),
                entity.getBillNeighborhood(),
                entity.getBillAddressLine(),
                entity.getBillPostalCode(),
                false
        ) : null;

        GuestInfo guestInfo = null;
        if (entity.getGuestEmail() != null) {
            guestInfo = new GuestInfo(
                    entity.getGuestFirstName(),
                    entity.getGuestLastName(),
                    new Email(entity.getGuestEmail()),
                    entity.getGuestPhone() != null ? new PhoneNumber(entity.getGuestPhone()) : null,
                    shippingAddress,
                    billingAddress
            );
        }

        List<OrderItem> items = mapItemsToDomain(entity.getOrderItems(), currency);
        List<OrderStatusChange> statusChanges = mapStatusHistoryToDomain(entity.getStatusHistory());

        return new Order(
                entity.getId(),
                entity.getOrderNumber(),
                entity.getUserId(),
                guestInfo,
                items,
                entity.getStatus(),
                statusChanges,
                shippingAddress,
                billingAddress,
                Money.of(entity.getSubtotal(), currency),
                Money.of(entity.getDiscountAmount(), currency),
                Money.of(entity.getShippingCost(), currency),
                Money.of(entity.getTotalAmount(), currency),
                entity.getCouponId(),
                entity.getCouponCode(),
                null,
                entity.getPaymentStatus(),
                entity.getCargoTrackingLink(),
                entity.getCargoCompany(),
                entity.isGiftWrapping(),
                entity.getGiftNote(),
                entity.getNotes(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }

    default OrderEntity toEntity(Order order) {
        if (order == null) {
            return null;
        }

        OrderEntity entity = OrderEntity.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .userId(order.getUserId())
                .status(order.getStatus())
                .paymentStatus(order.getPaymentStatus())
                .subtotal(order.getSubtotal().getAmount())
                .discountAmount(order.getDiscountAmount().getAmount())
                .shippingCost(order.getShippingCost().getAmount())
                .totalAmount(order.getTotalAmount().getAmount())
                .currency(order.getTotalAmount().getCurrency().name())
                .couponId(order.getCouponId())
                .couponCode(order.getCouponCode())
                .cargoTrackingLink(order.getCargoTrackingLink())
                .cargoCompany(order.getCargoCompany())
                .giftWrapping(order.isGiftWrapping())
                .giftNote(order.getGiftNote())
                .notes(order.getNotes())
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .build();

        Address shipping = order.getShippingAddress();
        if (shipping != null) {
            entity.setShipFullName(shipping.getFullName());
            entity.setShipPhone(shipping.getPhone());
            entity.setShipCity(shipping.getCity());
            entity.setShipDistrict(shipping.getDistrict());
            entity.setShipNeighborhood(shipping.getNeighborhood());
            entity.setShipAddressLine(shipping.getAddressLine());
            entity.setShipPostalCode(shipping.getPostalCode());
        }

        Address billing = order.getBillingAddress();
        if (billing != null) {
            entity.setBillFullName(billing.getFullName());
            entity.setBillPhone(billing.getPhone());
            entity.setBillCity(billing.getCity());
            entity.setBillDistrict(billing.getDistrict());
            entity.setBillNeighborhood(billing.getNeighborhood());
            entity.setBillAddressLine(billing.getAddressLine());
            entity.setBillPostalCode(billing.getPostalCode());
        }

        GuestInfo guest = order.getGuestInfo();
        if (guest != null) {
            entity.setGuestFirstName(guest.getFirstName());
            entity.setGuestLastName(guest.getLastName());
            entity.setGuestEmail(guest.getEmail().getValue());
            entity.setGuestPhone(guest.getPhone() != null ? guest.getPhone().getValue() : null);
        }

        List<OrderItemEntity> itemEntities = mapItemsToEntity(order.getItems(), entity);
        entity.setOrderItems(itemEntities);

        List<OrderStatusHistoryEntity> historyEntities = mapStatusHistoryToEntity(order.getStatusHistory(), entity);
        entity.setStatusHistory(historyEntities);

        return entity;
    }

    private List<OrderItem> mapItemsToDomain(List<OrderItemEntity> entities, Currency currency) {
        if (entities == null) {
            return Collections.emptyList();
        }
        return entities.stream()
                .map(e -> new OrderItem(
                        e.getProductId(),
                        e.getProductName(),
                        Money.of(e.getUnitPrice(), currency),
                        e.getQuantity()
                ))
                .collect(Collectors.toList());
    }

    private List<OrderStatusChange> mapStatusHistoryToDomain(List<OrderStatusHistoryEntity> entities) {
        if (entities == null) {
            return Collections.emptyList();
        }
        return entities.stream()
                .map(e -> new OrderStatusChange(
                        e.getFromStatus() != null ? OrderStatus.valueOf(e.getFromStatus()) : null,
                        OrderStatus.valueOf(e.getToStatus()),
                        e.getChangedAt(),
                        e.getChangedBy(),
                        e.getNote()
                ))
                .collect(Collectors.toList());
    }

    private List<OrderItemEntity> mapItemsToEntity(List<OrderItem> items, OrderEntity order) {
        if (items == null) {
            return new ArrayList<>();
        }
        String currency = order.getCurrency();
        return items.stream()
                .map(item -> OrderItemEntity.builder()
                        .order(order)
                        .productId(item.getProductId())
                        .productName(item.getProductName())
                        .unitPrice(item.getUnitPrice().getAmount())
                        .currency(currency)
                        .quantity(item.getQuantity())
                        .subtotal(item.getSubtotal().getAmount())
                        .build())
                .collect(Collectors.toList());
    }

    private List<OrderStatusHistoryEntity> mapStatusHistoryToEntity(List<OrderStatusChange> changes, OrderEntity order) {
        if (changes == null) {
            return new ArrayList<>();
        }
        return changes.stream()
                .map(change -> OrderStatusHistoryEntity.builder()
                        .order(order)
                        .fromStatus(change.getFromStatus() != null ? change.getFromStatus().name() : null)
                        .toStatus(change.getToStatus().name())
                        .changedAt(change.getChangedAt())
                        .changedBy(change.getChangedBy())
                        .note(change.getNote())
                        .build())
                .collect(Collectors.toList());
    }
}
