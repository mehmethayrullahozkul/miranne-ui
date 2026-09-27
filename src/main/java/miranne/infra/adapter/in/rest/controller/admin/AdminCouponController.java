package miranne.infra.adapter.in.rest.controller.admin;

import miranne.domain.model.common.Money;
import miranne.domain.model.common.PageResult;
import miranne.domain.model.coupon.Coupon;
import miranne.domain.model.coupon.CouponCondition;
import miranne.domain.usecase.coupon.CreateCouponUseCaseHandler;
import miranne.domain.usecase.coupon.DeactivateCouponRequest;
import miranne.domain.usecase.coupon.DeactivateCouponUseCaseHandler;
import miranne.domain.usecase.coupon.GetCouponByCodeUseCaseHandler;
import miranne.domain.usecase.coupon.ListCouponAssignmentsRequest;
import miranne.domain.usecase.coupon.ListCouponAssignmentsUseCaseHandler;
import miranne.domain.usecase.coupon.RevokeCouponFromUserUseCaseHandler;
import miranne.domain.usecase.coupon.RevokeCouponRequest;
import miranne.domain.usecase.coupon.SearchCouponsRequest;
import miranne.domain.usecase.coupon.SearchCouponsUseCaseHandler;
import miranne.domain.usecase.coupon.UpdateCouponUseCaseHandler;
import miranne.domain.usecase.coupon.AssignCouponToUsersUseCaseHandler;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.CouponAssignmentResponse;
import miranne.infra.adapter.in.rest.dto.response.CouponResponse;
import miranne.infra.adapter.in.rest.dto.response.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/coupons")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Admin - Kupon Yönetimi")
public class AdminCouponController {

    private final CreateCouponUseCaseHandler createCouponUseCase;
    private final UpdateCouponUseCaseHandler updateCouponUseCase;
    private final DeactivateCouponUseCaseHandler deactivateCouponUseCase;
    private final SearchCouponsUseCaseHandler searchCouponsUseCase;
    private final AssignCouponToUsersUseCaseHandler assignCouponToUsersUseCase;
    private final RevokeCouponFromUserUseCaseHandler revokeCouponFromUserUseCase;
    private final ListCouponAssignmentsUseCaseHandler listCouponAssignmentsUseCase;

    @Operation(summary = "Yeni kupon oluştur", description = "Yeni bir indirim kuponu oluşturur. Yüzdelik veya sabit tutarlı olabilir. Koşullar ve atama tipi (tüm kullanıcılar / belirli kullanıcılar) belirlenebilir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Kupon başarıyla oluşturuldu"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Geçersiz istek verisi")
    })
    @PostMapping
    public ResponseEntity<ApiResponse<CouponResponse>> create(
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.CreateCouponRequest request) {
        List<CouponCondition> conditions = request.conditions() != null
                ? request.conditions().stream()
                .map(c -> new CouponCondition(c.type(), c.value()))
                .toList()
                : Collections.emptyList();

        Money maxDiscount = request.maxDiscountAmount() != null
                ? Money.of(request.maxDiscountAmount())
                : null;

        Coupon coupon = createCouponUseCase.handle(
                new miranne.domain.usecase.coupon.CreateCouponRequest(
                        request.code(), request.description(), request.discountType(),
                        request.discountValue(), maxDiscount, request.validFrom(), request.validUntil(),
                        request.maxUsage(), request.maxUsagePerUser(), conditions, request.assignmentType()
                )
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(CouponResponse.fromDomain(coupon)));
    }

    @Operation(summary = "Kupon güncelle", description = "Mevcut kuponun bilgilerini günceller.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Kupon başarıyla güncellendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Kupon bulunamadı")
    })
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CouponResponse>> update(
            @Parameter(description = "Kupon ID") @PathVariable UUID id,
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.UpdateCouponRequest request) {
        List<CouponCondition> conditions = request.conditions() != null
                ? request.conditions().stream()
                .map(c -> new CouponCondition(c.type(), c.value()))
                .toList()
                : Collections.emptyList();

        Money maxDiscount = request.maxDiscountAmount() != null
                ? Money.of(request.maxDiscountAmount())
                : null;

        Coupon coupon = updateCouponUseCase.handle(
                new miranne.domain.usecase.coupon.UpdateCouponRequest(
                        id, request.code(), request.description(), request.discountType(),
                        request.discountValue(), maxDiscount, request.validFrom(), request.validUntil(),
                        request.maxUsage(), request.maxUsagePerUser(), conditions, request.assignmentType()
                )
        );
        return ResponseEntity.ok(ApiResponse.success(CouponResponse.fromDomain(coupon)));
    }

    @Operation(summary = "Kuponu devre dışı bırak", description = "Kuponu pasif duruma getirir. Artık kullanılamaz hale gelir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Kupon devre dışı bırakıldı"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Kupon bulunamadı")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deactivate(@Parameter(description = "Kupon ID") @PathVariable UUID id) {
        deactivateCouponUseCase.handle(new DeactivateCouponRequest(id));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "Kuponları ara ve listele", description = "Kupon kodu veya açıklamasında arama yapar. Sayfalama destekler.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Kupon listesi başarıyla döndü")
    })
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<CouponResponse>>> search(
            @Parameter(description = "Arama kelimesi (kupon kodu veya açıklama)") @RequestParam(required = false) String keyword,
            @Parameter(description = "Sayfa numarası", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Sayfa başına kupon sayısı", example = "20") @RequestParam(defaultValue = "20") int size) {
        PageResult<Coupon> result = searchCouponsUseCase.handle(new SearchCouponsRequest(keyword, page, size));
        PageResponse<CouponResponse> pageResponse = new PageResponse<>(
                result.content().stream().map(CouponResponse::fromDomain).toList(),
                result.page(),
                result.size(),
                result.totalElements(),
                result.totalPages()
        );
        return ResponseEntity.ok(ApiResponse.success(pageResponse));
    }

    @Operation(summary = "Kuponu kullanıcılara ata", description = "SPECIFIC_USERS tipli kuponu belirtilen kullanıcılara atar.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Kupon kullanıcılara atandı"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Kupon bulunamadı")
    })
    @PostMapping("/{id}/assignments")
    public ResponseEntity<ApiResponse<Void>> assignToUsers(
            JwtAuthenticationToken auth,
            @Parameter(description = "Kupon ID") @PathVariable UUID id,
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.AssignCouponRequest request) {
        UUID adminId = getCurrentUserId(auth);
        assignCouponToUsersUseCase.handle(
                new miranne.domain.usecase.coupon.AssignCouponRequest(id, request.userIds(), adminId)
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(null));
    }

    @Operation(summary = "Kullanıcıdan kupon atamasını kaldır", description = "Belirtilen kullanıcının kupon atamasını iptal eder.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Atama başarıyla kaldırıldı"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Kupon veya atama bulunamadı")
    })
    @DeleteMapping("/{id}/assignments/{userId}")
    public ResponseEntity<ApiResponse<Void>> revokeFromUser(
            @Parameter(description = "Kupon ID") @PathVariable UUID id,
            @Parameter(description = "Kullanıcı ID") @PathVariable UUID userId) {
        revokeCouponFromUserUseCase.handle(new RevokeCouponRequest(id, userId));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "Kupon atamalarını listele", description = "Belirtilen kupona atanmış tüm kullanıcıları listeler.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Atama listesi başarıyla döndü")
    })
    @GetMapping("/{id}/assignments")
    public ResponseEntity<ApiResponse<List<CouponAssignmentResponse>>> getAssignments(
            @Parameter(description = "Kupon ID") @PathVariable UUID id) {
        List<CouponAssignmentResponse> assignments = listCouponAssignmentsUseCase.handle(new ListCouponAssignmentsRequest(id)).stream()
                .map(CouponAssignmentResponse::fromDomain)
                .toList();
        return ResponseEntity.ok(ApiResponse.success(assignments));
    }

    private UUID getCurrentUserId(JwtAuthenticationToken auth) {
        return UUID.fromString(auth.getToken().getClaimAsString("user_id"));
    }
}
