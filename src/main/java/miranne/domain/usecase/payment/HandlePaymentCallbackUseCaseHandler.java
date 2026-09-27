package miranne.domain.usecase.payment;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.event.PaymentCompletedEvent;
import miranne.domain.event.PaymentFailedEvent;
import miranne.domain.model.common.OrderStatus;
import miranne.domain.model.common.PaymentStatus;
import miranne.domain.model.order.Order;
import miranne.domain.model.payment.Payment;
import miranne.domain.model.user.User;
import miranne.domain.port.out.DomainEventPublisher;
import miranne.domain.port.out.EmailSender;
import miranne.domain.port.out.PaymentGateway;
import miranne.domain.port.out.PaymentGateway.PaymentCallbackResult;
import miranne.domain.service.OrderService;
import miranne.domain.service.PaymentService;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@RequiredArgsConstructor
@Slf4j
public class HandlePaymentCallbackUseCaseHandler extends UseCaseHandler<Payment, HandlePaymentCallbackRequest> {

    private final PaymentService paymentService;
    private final OrderService orderService;
    private final UserService userService;
    private final PaymentGateway paymentGateway;
    private final DomainEventPublisher eventPublisher;
    private final EmailSender emailSender;

    @Override
    protected Payment execute(HandlePaymentCallbackRequest request) {
        PaymentCallbackResult result = paymentGateway.retrieveThreedsPayment(request.token());

        Payment existing = paymentService.findByExternalPaymentId(request.token());

        if (result.success()) {
            Payment completed = new Payment(
                    existing.getId(),
                    existing.getOrderId(),
                    result.externalPaymentId(),
                    existing.getAmount(),
                    PaymentStatus.COMPLETED,
                    existing.getPaymentMethod(),
                    Instant.now(),
                    existing.getRawProviderResponse(),
                    existing.getCreatedAt()
            );

            Payment saved = paymentService.save(completed);

            Order order = orderService.findById(existing.getOrderId());
            order.transitionTo(OrderStatus.PAYMENT_RECEIVED, null, "Payment completed");
            orderService.save(order);

            eventPublisher.publish(new PaymentCompletedEvent(
                    order.getId(), saved.getId(), saved.getAmount()));

            sendOrderConfirmationEmail(order);
            log.info("Payment completed for order: {}", order.getId());
            return saved;
        } else {
            log.warn("Payment failed for order {}: {}", existing.getOrderId(), result.errorMessage());

            Payment failed = new Payment(
                    existing.getId(),
                    existing.getOrderId(),
                    result.externalPaymentId(),
                    existing.getAmount(),
                    PaymentStatus.FAILED,
                    existing.getPaymentMethod(),
                    null,
                    existing.getRawProviderResponse(),
                    existing.getCreatedAt()
            );

            eventPublisher.publish(new PaymentFailedEvent(
                    existing.getOrderId(), result.errorMessage()));

            return paymentService.save(failed);
        }
    }

    private void sendOrderConfirmationEmail(Order order) {
        String email;
        String customerName;

        if (order.isGuestOrder()) {
            email = order.getGuestInfo().getEmail().getValue();
            customerName = order.getGuestInfo().getFirstName() + " " + order.getGuestInfo().getLastName();
        } else {
            User user = userService.findById(order.getUserId());
            email = user.getEmail().getValue();
            customerName = user.getFirstName() + " " + user.getLastName();
        }

        emailSender.sendOrderConfirmation(email, order.getOrderNumber(), customerName, order.getTotalAmount());
    }
}
