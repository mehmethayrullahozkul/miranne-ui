package miranne.domain.port.out;

import miranne.domain.model.common.Money;

/** E-posta gönderim işlemleri için çıkış portu. */
public interface EmailSender {

    /** Sipariş onay e-postası gönderir. */
    void sendOrderConfirmation(String to, String orderNumber, String customerName, Money totalAmount);

    /** Kargo bildirim e-postası gönderir. */
    void sendShippingNotification(String to, String orderNumber, String trackingLink, String cargoCompany);

    /** Şifre sıfırlama bağlantılı e-posta gönderir. */
    void sendPasswordReset(String to, String resetToken);

    /** Yeni kayıt hoş geldiniz e-postası gönderir. */
    void sendWelcome(String to, String firstName);
}
