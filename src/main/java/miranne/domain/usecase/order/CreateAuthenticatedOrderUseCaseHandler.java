package miranne.domain.usecase.order;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.event.OrderCreatedEvent;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.cart.Cart;
import miranne.domain.model.cart.CartItem;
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
import miranne.domain.model.user.User;
import miranne.domain.port.out.DomainEventPublisher;
import miranne.domain.service.CartService;
import miranne.domain.service.CouponService;
import miranne.domain.service.OrderService;
import miranne.domain.service.ProductService;
import miranne.domain.service.UserService;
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
public class CreateAuthenticatedOrderUseCaseHandler extends UseCaseHandler<Order, CreateAuthenticatedOrderRequest> {

    private final UserService userService;
    private final ProductService productService;
    private final CartService cartService;
    private final OrderService orderService;
    private final CouponService couponService;
    private final DomainEventPublisher eventPublisher;
    private final CouponValidationChain couponValidationChain;

    @Override
    protected Order execute(CreateAuthenticatedOrderRequest request) {
        User user = userService.findById(request.userId());

        Cart cart = cartService.getOrCreate(request.userId());
        if (cart.isEmpty()) {
            throw new MiranneException(ErrorResponse.EMPTY_CART);
        }

        List<UUID> productIds = cart.getItems().stream()
                .map(CartItem::getProductId)
                .toList();

        Map<UUID, Product> productMap = productService.findByIds(productIds).stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));

        List<OrderItem> orderItems = new ArrayList<>();
        for (CartItem cartItem : cart.getItems()) {
            Product product = productMap.get(cartItem.getProductId());
            if (!product.isInStock()) {
                throw new MiranneException(ErrorResponse.INSUFFICIENT_STOCK);
            }
            orderItems.add(new OrderItem(
                    product.getId(), product.getName(), product.getEffectivePrice(), cartItem.getQuantity()));
        }

        Money subtotal = orderItems.stream()
                .map(OrderItem::getSubtotal)
                .reduce(Money.zero(), Money::add);

        Address shippingAddress = user.getAddresses().stream()
                .filter(a -> a.getId().equals(request.shippingAddressId()))
                .findFirst()
                .orElseThrow(() -> new MiranneException(ErrorResponse.ADDRESS_NOT_FOUND));

        Address billingAddress = request.billingAddressId() != null
                ? user.getAddresses().stream()
                        .filter(a -> a.getId().equals(request.billingAddressId()))
                        .findFirst()
                        .orElseThrow(() -> new MiranneException(ErrorResponse.ADDRESS_NOT_FOUND))
                : shippingAddress;

        UUID couponId = null;
        String appliedCouponCode = null;
        Money discountAmount = Money.zero();

        if (request.couponCode() != null && !request.couponCode().isBlank()) {
            Coupon coupon = couponService.findByCode(request.couponCode());

            List<UUID> categoryIds = orderItems.stream()
                    .map(item -> productMap.get(item.getProductId()).getCategoryId())
                    .distinct()
                    .toList();

            boolean isFirstOrder = orderService.countByUserId(request.userId()) == 0;

            CouponValidationContext ctx = new CouponValidationContext(
                    request.userId(), subtotal, orderItems.size(), categoryIds, isFirstOrder);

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
                UUID.randomUUID(), orderNumber, request.userId(), null,
                orderItems, OrderStatus.PENDING_PAYMENT, Collections.emptyList(),
                shippingAddress, billingAddress,
                subtotal, discountAmount, shippingCost, totalAmount,
                couponId, appliedCouponCode, null, PaymentStatus.PENDING,
                null, null,
                request.giftWrapping(), request.giftNote(), request.notes(),
                now, now);

        Order savedOrder = orderService.save(order);

        cartService.deleteByUserId(request.userId());

        eventPublisher.publish(new OrderCreatedEvent(
                savedOrder.getId(), request.userId(), savedOrder.getOrderNumber(), savedOrder.getTotalAmount()));

        log.info("Authenticated order created: {} for user: {}", savedOrder.getOrderNumber(), request.userId());

        return savedOrder;
    }
}
