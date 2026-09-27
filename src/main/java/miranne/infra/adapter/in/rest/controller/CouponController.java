package miranne.infra.adapter.in.rest.controller;

import miranne.domain.model.common.Money;
import miranne.domain.model.coupon.validation.CouponValidationContext;
import miranne.domain.usecase.coupon.ApplyCouponRequest;
import miranne.domain.usecase.coupon.ApplyCouponUseCaseHandler;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.CouponDiscountResponse;
import miranne.infra.adapter.in.rest.dto.response.MoneyResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/coupons")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Kuponlar")
public class CouponController {

    private final ApplyCouponUseCaseHandler applyCouponUseCase;

    @Operation(summary = "Kupon doğrula ve indirim hesapla", description = "Kupon kodunu sipariş bağlamında doğrular ve uygulanacak indirim tutarını hesaplar. Kupon koşulları (minimum tutar, kategori vb.) kontrol edilir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Kupon geçerli, indirim tutarı hesaplandı"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Kupon koşulları karşılanmıyor"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Kupon bulunamadı")
    })
    @PostMapping("/validate")
    public ResponseEntity<ApiResponse<CouponDiscountResponse>> validateCoupon(
            JwtAuthenticationToken auth,
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.ValidateCouponRequest request) {
        UUID userId = getCurrentUserId(auth);
        CouponValidationContext ctx = new CouponValidationContext(
                userId,
                Money.of(request.orderTotal()),
                request.productCount(),
                request.categoryIds() != null ? request.categoryIds() : Collections.emptyList(),
                false
        );
        Money discount = applyCouponUseCase.handle(new ApplyCouponRequest(request.code(), ctx));
        CouponDiscountResponse response = new CouponDiscountResponse(
                request.code(),
                MoneyResponse.fromDomain(discount)
        );
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    private UUID getCurrentUserId(JwtAuthenticationToken auth) {
        return UUID.fromString(auth.getToken().getClaimAsString("user_id"));
    }
}
