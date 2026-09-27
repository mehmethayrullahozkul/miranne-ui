package miranne.infra.adapter.in.rest.controller;

import miranne.domain.model.cart.Cart;
import miranne.domain.usecase.cart.AddCartItemUseCaseHandler;
import miranne.domain.usecase.cart.ClearCartRequest;
import miranne.domain.usecase.cart.ClearCartUseCaseHandler;
import miranne.domain.usecase.cart.GetCartRequest;
import miranne.domain.usecase.cart.GetCartUseCaseHandler;
import miranne.domain.usecase.cart.RemoveCartItemRequest;
import miranne.domain.usecase.cart.RemoveCartItemUseCaseHandler;
import miranne.domain.usecase.cart.UpdateCartItemQuantityRequest;
import miranne.domain.usecase.cart.UpdateCartItemQuantityUseCaseHandler;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.CartResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cart")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Sepet")
public class CartController {

    private final GetCartUseCaseHandler getCartUseCase;
    private final AddCartItemUseCaseHandler addCartItemUseCase;
    private final UpdateCartItemQuantityUseCaseHandler updateCartItemQuantityUseCase;
    private final RemoveCartItemUseCaseHandler removeCartItemUseCase;
    private final ClearCartUseCaseHandler clearCartUseCase;

    @Operation(summary = "Sepeti görüntüle", description = "Giriş yapmış kullanıcının sepet içeriğini, toplam tutarı ve ürün sayısını döner.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Sepet başarıyla döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Kimlik doğrulama gerekli")
    })
    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getCart(JwtAuthenticationToken auth) {
        UUID userId = getCurrentUserId(auth);
        Cart cart = getCartUseCase.handle(new GetCartRequest(userId));
        return ResponseEntity.ok(ApiResponse.success(CartResponse.fromDomain(cart)));
    }

    @Operation(summary = "Sepete ürün ekle", description = "Belirtilen ürünü belirtilen miktarda sepete ekler. Ürün zaten sepette varsa miktarı günceller.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Ürün sepete eklendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Ürün bulunamadı")
    })
    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartResponse>> addItem(
            JwtAuthenticationToken auth,
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.AddCartItemRequest request) {
        UUID userId = getCurrentUserId(auth);
        Cart cart = addCartItemUseCase.handle(new miranne.domain.usecase.cart.AddCartItemRequest(
                userId, request.productId(), request.quantity()
        ));
        return ResponseEntity.ok(ApiResponse.success(CartResponse.fromDomain(cart)));
    }

    @Operation(summary = "Sepetteki ürün miktarını güncelle", description = "Sepetteki belirtilen ürünün miktarını günceller.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Miktar güncellendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Ürün sepette bulunamadı")
    })
    @PutMapping("/items/{productId}")
    public ResponseEntity<ApiResponse<CartResponse>> updateItemQuantity(
            JwtAuthenticationToken auth,
            @Parameter(description = "Ürün ID") @PathVariable UUID productId,
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.UpdateCartItemRequest request) {
        UUID userId = getCurrentUserId(auth);
        Cart cart = updateCartItemQuantityUseCase.handle(new UpdateCartItemQuantityRequest(
                userId, productId, request.quantity()
        ));
        return ResponseEntity.ok(ApiResponse.success(CartResponse.fromDomain(cart)));
    }

    @Operation(summary = "Sepetten ürün çıkar", description = "Belirtilen ürünü sepetten tamamen kaldırır.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Ürün sepetten çıkarıldı"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Ürün sepette bulunamadı")
    })
    @DeleteMapping("/items/{productId}")
    public ResponseEntity<ApiResponse<CartResponse>> removeItem(
            JwtAuthenticationToken auth,
            @Parameter(description = "Ürün ID") @PathVariable UUID productId) {
        UUID userId = getCurrentUserId(auth);
        Cart cart = removeCartItemUseCase.handle(new RemoveCartItemRequest(userId, productId));
        return ResponseEntity.ok(ApiResponse.success(CartResponse.fromDomain(cart)));
    }

    @Operation(summary = "Sepeti temizle", description = "Kullanıcının sepetindeki tüm ürünleri kaldırır.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Sepet temizlendi")
    })
    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearCart(JwtAuthenticationToken auth) {
        UUID userId = getCurrentUserId(auth);
        clearCartUseCase.handle(new ClearCartRequest(userId));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    private UUID getCurrentUserId(JwtAuthenticationToken auth) {
        return UUID.fromString(auth.getToken().getClaimAsString("user_id"));
    }
}
