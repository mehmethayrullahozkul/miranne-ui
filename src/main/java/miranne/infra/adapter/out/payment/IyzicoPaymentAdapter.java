package miranne.infra.adapter.out.payment;

import miranne.domain.model.common.Money;
import miranne.domain.port.out.PaymentGateway;
import com.iyzipay.Options;
import com.iyzipay.model.*;
import com.iyzipay.request.CreatePaymentRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class IyzicoPaymentAdapter implements PaymentGateway {

    private final Options iyzicoOptions;

    @Override
    public PaymentInitResult initializeThreedsPayment(
            String buyerName, String buyerEmail, String buyerPhone,
            String buyerAddress, String buyerCity, String buyerCountry,
            String cardHolderName, String cardNumber, String expireMonth, String expireYear, String cvc,
            Money amount, String orderId, String callbackUrl) {

        CreatePaymentRequest request = new CreatePaymentRequest();
        request.setLocale(Locale.TR.getValue());
        request.setConversationId(orderId);
        request.setPrice(amount.getAmount());
        request.setPaidPrice(amount.getAmount());
        request.setCurrency(com.iyzipay.model.Currency.TRY.name());
        request.setInstallment(1);
        request.setPaymentChannel(PaymentChannel.WEB.name());
        request.setPaymentGroup(PaymentGroup.PRODUCT.name());
        request.setCallbackUrl(callbackUrl);

        PaymentCard paymentCard = new PaymentCard();
        paymentCard.setCardHolderName(cardHolderName);
        paymentCard.setCardNumber(cardNumber);
        paymentCard.setExpireMonth(expireMonth);
        paymentCard.setExpireYear(expireYear);
        paymentCard.setCvc(cvc);
        paymentCard.setRegisterCard(0);
        request.setPaymentCard(paymentCard);

        Buyer buyer = new Buyer();
        buyer.setId(orderId);
        buyer.setName(buyerName);
        buyer.setSurname(buyerName);
        buyer.setEmail(buyerEmail);
        buyer.setGsmNumber(buyerPhone);
        buyer.setIdentityNumber("00000000000");
        buyer.setRegistrationAddress(buyerAddress);
        buyer.setIp("127.0.0.1");
        buyer.setCity(buyerCity);
        buyer.setCountry(buyerCountry);
        request.setBuyer(buyer);

        Address shippingAddress = new Address();
        shippingAddress.setContactName(buyerName);
        shippingAddress.setCity(buyerCity);
        shippingAddress.setAddress(buyerAddress);
        shippingAddress.setCountry(buyerCountry);
        request.setShippingAddress(shippingAddress);
        request.setBillingAddress(shippingAddress);

        BasketItem basketItem = new BasketItem();
        basketItem.setId(orderId);
        basketItem.setName("Order " + orderId);
        basketItem.setCategory1("General");
        basketItem.setItemType(BasketItemType.PHYSICAL.name());
        basketItem.setPrice(amount.getAmount());
        request.setBasketItems(List.of(basketItem));

        try {
            ThreedsInitialize threedsInitialize = ThreedsInitialize.create(request, iyzicoOptions);
            if ("success".equals(threedsInitialize.getStatus())) {
                return new PaymentInitResult(threedsInitialize.getHtmlContent(), orderId);
            }
            log.error("iyzico 3DS init failed: {}", threedsInitialize.getErrorMessage());
            return new PaymentInitResult(null, null);
        } catch (Exception e) {
            log.error("iyzico 3DS init exception", e);
            return new PaymentInitResult(null, null);
        }
    }

    @Override
    public PaymentCallbackResult retrieveThreedsPayment(String paymentToken) {
        try {
            com.iyzipay.request.CreateThreedsPaymentRequest request =
                    new com.iyzipay.request.CreateThreedsPaymentRequest();
            request.setLocale(Locale.TR.getValue());
            request.setPaymentId(paymentToken);

            ThreedsPayment threedsPayment = ThreedsPayment.create(request, iyzicoOptions);
            if ("success".equals(threedsPayment.getStatus())) {
                return new PaymentCallbackResult(true, threedsPayment.getPaymentId(), null);
            }
            return new PaymentCallbackResult(false, null, threedsPayment.getErrorMessage());
        } catch (Exception e) {
            log.error("iyzico 3DS payment retrieve exception", e);
            return new PaymentCallbackResult(false, null, e.getMessage());
        }
    }

    @Override
    public boolean refund(String externalPaymentId, Money amount) {
        try {
            com.iyzipay.request.CreateRefundRequest request = new com.iyzipay.request.CreateRefundRequest();
            request.setLocale(Locale.TR.getValue());
            request.setPaymentTransactionId(externalPaymentId);
            request.setPrice(amount.getAmount());
            request.setCurrency(com.iyzipay.model.Currency.TRY.name());
            request.setIp("127.0.0.1");

            Refund refund = Refund.create(request, iyzicoOptions);
            return "success".equals(refund.getStatus());
        } catch (Exception e) {
            log.error("iyzico refund exception: paymentId={}", externalPaymentId, e);
            return false;
        }
    }
}
