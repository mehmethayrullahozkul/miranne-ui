package miranne.domain.usecase.order;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.event.OrderCreatedEvent;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.common.Money;
import miranne.domain.model.common.OrderStatus;
import miranne.domain.model.common.PaymentStatus;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.model.coupon.validation.CouponValidationChain;
import miranne.domain.model.coupon.validation.CouponValidationContext;
import miranne.domain.model.coupon.validation.CouponValidationResult;
import miranne.domain.model.order.Order;
import miranne.domain.model.order.OrderItem;
import miranne.domain.model.product.Product;
import miranne.domain.model.user.Address;
import miranne.domain.port.out.DomainEventPublisher;
import miranne.domain.service.CouponService;
import miranne.domain.service.OrderService;
import miranne.domain.service.ProductService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CreateGuestOrderUseCaseHandler extends UseCaseHandler<Order, CreateGuestOrderRequest> {

    private final ProductService productService;
    private final OrderService orderService;
    private final CouponService couponService;
    private final DomainEventPublisher eventPublisher;
    private final CouponValidationChain couponValidationChain;

    @Override
    protected Order execute(CreateGuestOrderRequest request) {
        List<UUID> productIds = request.items().stream()
                .map(OrderItemCommand::productId)
                .toList();

        Map<UUID, Product> productMap = productService.findByIds(productIds).stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));

        List<OrderItem> orderItems = new ArrayList<>();
        for (OrderItemCommand item : request.items()) {
            Product product = productMap.get(item.productId());
            if (!product.isInStock()) {
                throw new MiranneException(ErrorResponse.INSUFFICIENT_STOCK);
            }
            orderItems.add(new OrderItem(
                    product.getId(), product.getName(), product.getEffectivePrice(), item.quantity()));
        }

        Money subtotal = orderItems.stream()
                .map(OrderItem::getSubtotal)
                .reduce(Money.zero(), Money::add);

        Address shippingAddress = request.guestInfo().getShippingAddress();
        Address billingAddress = request.guestInfo().getBillingAddress();

        UUID couponId = null;
        String appliedCouponCode = null;
        Money discountAmount = Money.zero();

        if (request.couponCode() != null && !request.couponCode().isBlank()) {
            Coupon coupon = couponService.findByCode(request.couponCode());

            List<UUID> categoryIds = orderItems.stream()
                    .map(item2 -> productMap.get(item2.getProductId()).getCategoryId())
                    .distinct()
                    .toList();

            CouponValidationContext ctx = new CouponValidationContext(
                    null, subtotal, orderItems.size(), categoryIds, true);

            CouponValidationResult result = couponValidationChain.validate(coupon, ctx);
            if (!result.valid()) {
                throw new MiranneException(ErrorResponse.COUPON_CONDITION_NOT_MET, result.failureReason());
            }

            discountAmount = result.discountAmount();
            couponId = coupon.getId();
            appliedCouponCode = coupon.getCode();
            couponService.incrementUsage(coupon.getId());
        }

        Money shippingCost = Money.zero();
        Money totalAmount = subtotal.subtract(discountAmount).add(shippingCost);

        String orderNumber = orderService.generateOrderNumber();
        Instant now = Instant.now();

        Order order = new Order(
                UUID.randomUUID(), orderNumber, null, request.guestInfo(),
                orderItems, OrderStatus.PENDING_PAYMENT, Collections.emptyList(),
                shippingAddress, billingAddress,
                subtotal, discountAmount, shippingCost, totalAmount,
                couponId, appliedCouponCode, null, PaymentStatus.PENDING,
                null, null,
                request.giftWrapping(), request.giftNote(), request.notes(),
                now, now);

        Order savedOrder = orderService.save(order);

        eventPublisher.publish(new OrderCreatedEvent(
                savedOrder.getId(), null, savedOrder.getOrderNumber(), savedOrder.getTotalAmount()));

        log.info("Guest order created: {}", savedOrder.getOrderNumber());

        return savedOrder;
    }
}
