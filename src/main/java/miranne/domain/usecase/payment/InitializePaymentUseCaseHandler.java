package miranne.domain.usecase.payment;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.model.common.PaymentStatus;
import miranne.domain.model.order.Order;
import miranne.domain.model.payment.Payment;
import miranne.domain.model.user.Address;
import miranne.domain.model.user.User;
import miranne.domain.port.out.PaymentGateway;
import miranne.domain.port.out.PaymentGateway.PaymentInitResult;
import miranne.domain.service.OrderService;
import miranne.domain.service.PaymentService;
import miranne.domain.service.UserService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class InitializePaymentUseCaseHandler extends UseCaseHandler<String, InitializePaymentRequest> {

    private final OrderService orderService;
    private final UserService userService;
    private final PaymentService paymentService;
    private final PaymentGateway paymentGateway;

    @Value("${almira.payment.callback-url:http://localhost:8080/api/v1/payments/callback}")
    private String callbackUrl;

    @Override
    protected String execute(InitializePaymentRequest request) {
        Order order = orderService.findById(request.orderId());

        String buyerName;
        String buyerEmail;
        String buyerPhone;
        String buyerCountry = "Turkey";

        if (order.getUserId() != null) {
            User user = userService.findById(order.getUserId());
            buyerName = user.getFirstName() + " " + user.getLastName();
            buyerEmail = user.getEmail().getValue();
            buyerPhone = user.getPhone().getValue();
        } else {
            buyerName = order.getGuestInfo().getFirstName() + " " + order.getGuestInfo().getLastName();
            buyerEmail = order.getGuestInfo().getEmail().getValue();
            buyerPhone = order.getGuestInfo().getPhone().getValue();
        }

        Address shippingAddress = order.getShippingAddress();
        String buyerAddress = shippingAddress.getAddressLine();
        String buyerCity = shippingAddress.getCity();

        PaymentInitResult result = paymentGateway.initializeThreedsPayment(
                buyerName, buyerEmail, buyerPhone, buyerAddress, buyerCity, buyerCountry,
                request.cardHolderName(), request.cardNumber(),
                request.expireMonth(), request.expireYear(), request.cvc(),
                order.getTotalAmount(), order.getId().toString(), callbackUrl
        );

        if (result.htmlContent() == null) {
            throw new MiranneException(ErrorResponse.PAYMENT_FAILED, "Payment initialization failed");
        }

        Payment payment = new Payment(
                UUID.randomUUID(),
                request.orderId(),
                result.paymentToken(),
                order.getTotalAmount(),
                PaymentStatus.PENDING,
                null,
                null,
                null,
                Instant.now()
        );

        paymentService.save(payment);
        log.info("Payment initialized for order: {}", request.orderId());
        return result.htmlContent();
    }
}
