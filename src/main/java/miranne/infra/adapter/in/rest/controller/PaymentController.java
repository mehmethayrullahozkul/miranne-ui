package miranne.infra.adapter.in.rest.controller;

import miranne.domain.model.payment.Payment;
import miranne.domain.usecase.payment.GetPaymentByOrderIdRequest;
import miranne.domain.usecase.payment.GetPaymentByOrderIdUseCaseHandler;
import miranne.domain.usecase.payment.HandlePaymentCallbackRequest;
import miranne.domain.usecase.payment.HandlePaymentCallbackUseCaseHandler;
import miranne.domain.usecase.payment.InitializePaymentUseCaseHandler;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.PaymentResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Ödeme")
public class PaymentController {

    private final InitializePaymentUseCaseHandler initializePaymentUseCase;
    private final HandlePaymentCallbackUseCaseHandler handlePaymentCallbackUseCase;
    private final GetPaymentByOrderIdUseCaseHandler getPaymentByOrderIdUseCase;

    @Operation(summary = "Ödeme başlat (3D Secure)", description = "Sipariş için iyzico üzerinden 3D Secure ödeme sürecini başlatır. Başarılı olursa 3D Secure HTML sayfası döner, bu sayfa tarayıcıda gösterilmelidir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "3D Secure HTML sayfası döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Geçersiz kart bilgisi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Sipariş bulunamadı")
    })
    @PostMapping("/initialize")
    public ResponseEntity<ApiResponse<String>> initializePayment(
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.InitializePaymentRequest request,
            HttpServletRequest httpRequest) {
        String ip = httpRequest.getRemoteAddr();
        String threeDsHtml = initializePaymentUseCase.handle(
                new miranne.domain.usecase.payment.InitializePaymentRequest(
                        request.orderId(), request.cardHolderName(), request.cardNumber(),
                        request.expireMonth(), request.expireYear(), request.cvc(), ip
                )
        );
        return ResponseEntity.ok(ApiResponse.success(threeDsHtml));
    }

    @Operation(summary = "3D Secure callback", description = "iyzico 3D Secure doğrulaması tamamlandıktan sonra çağrılan callback endpoint'i. Kimlik doğrulama gerektirmez.")
    @SecurityRequirements
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Ödeme sonucu işlendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Ödeme başarısız")
    })
    @PostMapping("/callback")
    public ResponseEntity<ApiResponse<PaymentResponse>> handleCallback(
            @Parameter(description = "iyzico tarafından dönen doğrulama token'ı") @RequestParam String token) {
        Payment payment = handlePaymentCallbackUseCase.handle(new HandlePaymentCallbackRequest(token));
        return ResponseEntity.ok(ApiResponse.success(PaymentResponse.fromDomain(payment)));
    }

    @Operation(summary = "Sipariş ödeme bilgisini getir", description = "Belirtilen siparişin ödeme detaylarını döner.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Ödeme bilgisi başarıyla döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Ödeme bulunamadı")
    })
    @GetMapping("/orders/{orderId}")
    public ResponseEntity<ApiResponse<PaymentResponse>> getByOrderId(
            @Parameter(description = "Sipariş ID") @PathVariable UUID orderId) {
        Payment payment = getPaymentByOrderIdUseCase.handle(new GetPaymentByOrderIdRequest(orderId));
        return ResponseEntity.ok(ApiResponse.success(PaymentResponse.fromDomain(payment)));
    }
}
