package miranne.domain.port.out;

import miranne.domain.model.common.Money;

/** Dış ödeme sistemi (iyzico) ile entegrasyon için çıkış portu. */
public interface PaymentGateway {

    /** 3D Secure ödeme akışını başlatır, yönlendirme HTML'i ve token döner. */
    PaymentInitResult initializeThreedsPayment(String buyerName, String buyerEmail, String buyerPhone,
                                               String buyerAddress, String buyerCity, String buyerCountry,
                                               String cardHolderName, String cardNumber,
                                               String expireMonth, String expireYear, String cvc,
                                               Money amount, String orderId, String callbackUrl);

    /** 3D Secure doğrulama sonucunu ödeme sağlayıcısından sorgular. */
    PaymentCallbackResult retrieveThreedsPayment(String paymentToken);

    /** Belirtilen ödemeyi kısmen veya tamamen iade eder. */
    boolean refund(String externalPaymentId, Money amount);

    record PaymentInitResult(String htmlContent, String paymentToken) {
    }

    record PaymentCallbackResult(boolean success, String externalPaymentId, String errorMessage) {
    }
}
