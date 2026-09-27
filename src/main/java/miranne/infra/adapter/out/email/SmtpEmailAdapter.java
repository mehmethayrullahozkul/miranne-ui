package miranne.infra.adapter.out.email;

import miranne.domain.model.common.Money;
import miranne.domain.port.out.EmailSender;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Slf4j
@Component
@RequiredArgsConstructor
public class SmtpEmailAdapter implements EmailSender {

    private static final String FROM_ADDRESS = "noreply@almira.com";
    private static final String FROM_NAME = "Almira";

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Override
    public void sendOrderConfirmation(String to, String orderNumber, String customerName, Money totalAmount) {
        Context context = new Context();
        context.setVariable("orderNumber", orderNumber);
        context.setVariable("customerName", customerName);
        context.setVariable("totalAmount", totalAmount.toString());
        sendHtmlEmail(to, "Siparis Onayiniz - " + orderNumber, "order-confirmation", context);
    }

    @Override
    public void sendShippingNotification(String to, String orderNumber, String trackingLink, String cargoCompany) {
        Context context = new Context();
        context.setVariable("orderNumber", orderNumber);
        context.setVariable("trackingLink", trackingLink);
        context.setVariable("cargoCompany", cargoCompany);
        sendHtmlEmail(to, "Siparisiz Kargoya Verildi - " + orderNumber, "shipping-notification", context);
    }

    @Override
    public void sendPasswordReset(String to, String resetToken) {
        Context context = new Context();
        context.setVariable("resetToken", resetToken);
        sendHtmlEmail(to, "Sifre Sifirlama", "password-reset", context);
    }

    @Override
    public void sendWelcome(String to, String firstName) {
        Context context = new Context();
        context.setVariable("firstName", firstName);
        sendHtmlEmail(to, "Almira'ya Hos Geldiniz!", "welcome", context);
    }

    private void sendHtmlEmail(String to, String subject, String templateName, Context context) {
        try {
            String html = templateEngine.process(templateName, context);
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(FROM_ADDRESS, FROM_NAME);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(message);
            log.info("Email sent: to={}, subject={}", to, subject);
        } catch (MessagingException | java.io.UnsupportedEncodingException e) {
            log.error("Failed to send email: to={}, subject={}", to, subject, e);
        }
    }
}
