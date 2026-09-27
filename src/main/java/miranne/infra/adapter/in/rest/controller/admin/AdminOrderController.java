package miranne.infra.adapter.in.rest.controller.admin;

import miranne.domain.model.common.OrderStatus;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.order.Order;
import miranne.domain.usecase.order.GetOrderByIdRequest;
import miranne.domain.usecase.order.GetOrderByIdUseCaseHandler;
import miranne.domain.usecase.order.SearchOrdersRequest;
import miranne.domain.usecase.order.SearchOrdersUseCaseHandler;
import miranne.domain.usecase.order.SetCargoTrackingUseCaseHandler;
import miranne.domain.usecase.order.UpdateOrderStatusUseCaseHandler;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.OrderResponse;
import miranne.infra.adapter.in.rest.dto.response.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/orders")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Admin - Sipariş Yönetimi")
public class AdminOrderController {

    private final SearchOrdersUseCaseHandler searchOrdersUseCase;
    private final GetOrderByIdUseCaseHandler getOrderByIdUseCase;
    private final UpdateOrderStatusUseCaseHandler updateOrderStatusUseCase;
    private final SetCargoTrackingUseCaseHandler setCargoTrackingUseCase;

    @Operation(summary = "Siparişleri ara ve listele", description = "Anahtar kelime ve/veya durum bazlı sipariş arar. Sayfalama destekler.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Sipariş listesi başarıyla döndü")
    })
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> searchOrders(
            @Parameter(description = "Arama kelimesi (sipariş numarası, müşteri adı vb.)") @RequestParam(required = false) String keyword,
            @Parameter(description = "Sipariş durumu filtresi") @RequestParam(required = false) OrderStatus status,
            @Parameter(description = "Sayfa numarası", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Sayfa başına sipariş sayısı", example = "20") @RequestParam(defaultValue = "20") int size) {
        PageResult<Order> result = searchOrdersUseCase.handle(new SearchOrdersRequest(keyword, status, page, size));
        PageResponse<OrderResponse> pageResponse = new PageResponse<>(
                result.content().stream().map(OrderResponse::fromDomain).toList(),
                result.page(),
                result.size(),
                result.totalElements(),
                result.totalPages()
        );
        return ResponseEntity.ok(ApiResponse.success(pageResponse));
    }

    @Operation(summary = "Sipariş detayı getir", description = "ID ile sipariş detay bilgisini getirir. Durum geçmişi dahildir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Sipariş detayı başarıyla döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Sipariş bulunamadı")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> getById(@Parameter(description = "Sipariş ID") @PathVariable UUID id) {
        Order order = getOrderByIdUseCase.handle(new GetOrderByIdRequest(id));
        return ResponseEntity.ok(ApiResponse.success(OrderResponse.fromDomain(order)));
    }

    @Operation(summary = "Sipariş durumunu güncelle", description = "Siparişin durumunu günceller. Sadece izin verilen geçişler yapılabilir (ör. PREPARING -> SHIPPED). Not alanı opsiyoneldir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Durum başarıyla güncellendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Geçersiz durum geçişi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Sipariş bulunamadı")
    })
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Void>> updateStatus(
            JwtAuthenticationToken auth,
            @Parameter(description = "Sipariş ID") @PathVariable UUID id,
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.UpdateOrderStatusRequest request) {
        UUID adminId = getCurrentUserId(auth);
        updateOrderStatusUseCase.handle(new miranne.domain.usecase.order.UpdateOrderStatusRequest(
                id, request.status(), adminId, request.note()
        ));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "Kargo takip bilgisi ekle", description = "Siparişe kargo firması ve takip bağlantısı ekler.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Kargo bilgisi başarıyla eklendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Sipariş bulunamadı")
    })
    @PatchMapping("/{id}/cargo")
    public ResponseEntity<ApiResponse<Void>> setCargoTracking(
            @Parameter(description = "Sipariş ID") @PathVariable UUID id,
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.SetCargoTrackingRequest request) {
        setCargoTrackingUseCase.handle(new miranne.domain.usecase.order.SetCargoTrackingRequest(
                id, request.trackingLink(), request.cargoCompany()
        ));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    private UUID getCurrentUserId(JwtAuthenticationToken auth) {
        return UUID.fromString(auth.getToken().getClaimAsString("user_id"));
    }
}
