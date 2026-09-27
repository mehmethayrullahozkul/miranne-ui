package miranne.domain.usecase.payment;

import lombok.RequiredArgsConstructor;
import miranne.domain.model.payment.Payment;
import miranne.domain.service.PaymentService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class GetPaymentByOrderIdUseCaseHandler extends UseCaseHandler<Payment, GetPaymentByOrderIdRequest> {

    private final PaymentService paymentService;

    @Override
    protected Payment execute(GetPaymentByOrderIdRequest request) {
        return paymentService.findByOrderId(request.orderId());
    }
}
