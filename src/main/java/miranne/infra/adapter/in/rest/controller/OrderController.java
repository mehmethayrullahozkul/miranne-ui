package miranne.infra.adapter.in.rest.controller;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.order.Order;
import miranne.domain.model.user.Address;
import miranne.domain.model.user.Email;
import miranne.domain.model.user.GuestInfo;
import miranne.domain.model.user.PhoneNumber;
import miranne.domain.usecase.order.CreateAuthenticatedOrderRequest;
import miranne.domain.usecase.order.CreateAuthenticatedOrderUseCaseHandler;
import miranne.domain.usecase.order.CreateGuestOrderUseCaseHandler;
import miranne.domain.usecase.order.GetOrderByNumberRequest;
import miranne.domain.usecase.order.GetOrderByNumberUseCaseHandler;
import miranne.domain.usecase.order.ListUserOrdersRequest;
import miranne.domain.usecase.order.ListUserOrdersUseCaseHandler;
import miranne.domain.usecase.order.OrderItemCommand;
import miranne.infra.adapter.in.rest.dto.request.CreateGuestOrderRequest;
import miranne.infra.adapter.in.rest.dto.request.CreateOrderRequest;
import miranne.infra.adapter.in.rest.dto.request.GuestCheckoutAddressRequest;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.OrderResponse;
import miranne.infra.adapter.in.rest.dto.response.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Siparişler")
public class OrderController {

    private final CreateAuthenticatedOrderUseCaseHandler createAuthenticatedOrderUseCase;
    private final CreateGuestOrderUseCaseHandler createGuestOrderUseCase;
    private final ListUserOrdersUseCaseHandler listUserOrdersUseCase;
    private final GetOrderByNumberUseCaseHandler getOrderByNumberUseCase;

    @Operation(summary = "Üye siparişi oluştur", description = "Giriş yapmış kullanıcının sepetindeki ürünlerden yeni bir sipariş oluşturur. Teslimat ve fatura adresi ID ile belirtilir. Kupon kodu opsiyoneldir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Sipariş başarıyla oluşturuldu"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Sepet boş veya geçersiz adres"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Kimlik doğrulama gerekli")
    })
    @PostMapping
    public ResponseEntity<ApiResponse<OrderResponse>> createOrder(
            JwtAuthenticationToken auth,
            @Valid @RequestBody CreateOrderRequest request) {
        UUID userId = getCurrentUserId(auth);
        Order order = createAuthenticatedOrderUseCase.handle(new CreateAuthenticatedOrderRequest(
                userId, request.shippingAddressId(), request.billingAddressId(),
                request.couponCode(), request.giftWrapping(), request.giftNote(), request.notes()
        ));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(OrderResponse.fromDomain(order)));
    }

    @Operation(summary = "Misafir siparişi oluştur", description = "Kayıt olmadan sipariş oluşturur. Misafir bilgileri, adres ve ürün listesi gövdede gönderilir. Kimlik doğrulama gerektirmez.")
    @SecurityRequirements
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Misafir siparişi başarıyla oluşturuldu"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Geçersiz istek verisi veya yetersiz stok")
    })
    @PostMapping("/guest")
    public ResponseEntity<ApiResponse<OrderResponse>> createGuestOrder(
            @Valid @RequestBody CreateGuestOrderRequest request) {
        GuestInfo guestInfo = new GuestInfo(
                request.firstName(),
                request.lastName(),
                new Email(request.email()),
                new PhoneNumber(request.phone()),
                toAddress(request.shippingAddress()),
                request.billingAddress() != null ? toAddress(request.billingAddress()) : null
        );
        List<OrderItemCommand> items = request.items().stream()
                .map(i -> new OrderItemCommand(i.productId(), i.quantity()))
                .toList();
        Order order = createGuestOrderUseCase.handle(
                new miranne.domain.usecase.order.CreateGuestOrderRequest(
                        guestInfo, items,
                        request.couponCode(), request.giftWrapping(),
                        request.giftNote(), request.notes()
                )
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(OrderResponse.fromDomain(order)));
    }

    @Operation(summary = "Kullanıcı siparişlerini listele", description = "Giriş yapmış kullanıcının tüm siparişlerini sayfalı olarak listeler.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Sipariş listesi başarıyla döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Kimlik doğrulama gerekli")
    })
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> getUserOrders(
            JwtAuthenticationToken auth,
            @Parameter(description = "Sayfa numarası (0'dan başlar)", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Sayfa başına sipariş sayısı", example = "20") @RequestParam(defaultValue = "20") int size) {
        UUID userId = getCurrentUserId(auth);
        PageResult<Order> result = listUserOrdersUseCase.handle(new ListUserOrdersRequest(userId, page, size));
        PageResponse<OrderResponse> pageResponse = new PageResponse<>(
                result.content().stream().map(OrderResponse::fromDomain).toList(),
                result.page(),
                result.size(),
                result.totalElements(),
                result.totalPages()
        );
        return ResponseEntity.ok(ApiResponse.success(pageResponse));
    }

    @Operation(summary = "Sipariş takibi", description = "Sipariş numarası ile sipariş durumunu ve detaylarını sorgular. Kimlik doğrulama gerektirmez.")
    @SecurityRequirements
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Sipariş detayı başarıyla döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Sipariş bulunamadı")
    })
    @GetMapping("/track/{orderNumber}")
    public ResponseEntity<ApiResponse<OrderResponse>> trackOrder(
            @Parameter(description = "Sipariş numarası", example = "ALM-20240101-ABC123") @PathVariable String orderNumber) {
        Order order = getOrderByNumberUseCase.handle(new GetOrderByNumberRequest(orderNumber));
        return ResponseEntity.ok(ApiResponse.success(OrderResponse.fromDomain(order)));
    }

    private Address toAddress(GuestCheckoutAddressRequest req) {
        return new Address(
                UUID.randomUUID(), req.title(), req.fullName(), req.phone(),
                req.city(), req.district(), req.neighborhood(),
                req.addressLine(), req.postalCode(), false
        );
    }

    private UUID getCurrentUserId(JwtAuthenticationToken auth) {
        return UUID.fromString(auth.getToken().getClaimAsString("user_id"));
    }
}
