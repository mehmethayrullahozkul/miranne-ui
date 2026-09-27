package miranne.infra.adapter.in.rest.controller;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.product.Product;
import miranne.domain.usecase.favorite.AddFavoriteRequest;
import miranne.domain.usecase.favorite.AddFavoriteUseCaseHandler;
import miranne.domain.usecase.favorite.CheckFavoriteRequest;
import miranne.domain.usecase.favorite.CheckFavoriteUseCaseHandler;
import miranne.domain.usecase.favorite.ListFavoritesRequest;
import miranne.domain.usecase.favorite.ListFavoritesUseCaseHandler;
import miranne.domain.usecase.favorite.RemoveFavoriteRequest;
import miranne.domain.usecase.favorite.RemoveFavoriteUseCaseHandler;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.PageResponse;
import miranne.infra.adapter.in.rest.dto.response.ProductResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/favorites")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Favoriler")
public class FavoriteController {

    private final ListFavoritesUseCaseHandler listFavoritesUseCase;
    private final AddFavoriteUseCaseHandler addFavoriteUseCase;
    private final RemoveFavoriteUseCaseHandler removeFavoriteUseCase;
    private final CheckFavoriteUseCaseHandler checkFavoriteUseCase;

    @Operation(summary = "Favori ürünleri listele", description = "Kullanıcının favori listesindeki ürünleri sayfalı olarak döner.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Favori listesi başarıyla döndü")
    })
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ProductResponse>>> getFavorites(
            JwtAuthenticationToken auth,
            @Parameter(description = "Sayfa numarası", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Sayfa başına ürün sayısı", example = "20") @RequestParam(defaultValue = "20") int size) {
        UUID userId = getCurrentUserId(auth);
        PageResult<Product> result = listFavoritesUseCase.handle(new ListFavoritesRequest(userId, page, size));
        PageResponse<ProductResponse> pageResponse = new PageResponse<>(
                result.content().stream().map(ProductResponse::fromDomain).toList(),
                result.page(),
                result.size(),
                result.totalElements(),
                result.totalPages()
        );
        return ResponseEntity.ok(ApiResponse.success(pageResponse));
    }

    @Operation(summary = "Favorilere ekle", description = "Belirtilen ürünü kullanıcının favori listesine ekler.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Ürün favorilere eklendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Ürün bulunamadı"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Ürün zaten favorilerde")
    })
    @PostMapping("/{productId}")
    public ResponseEntity<ApiResponse<Void>> addFavorite(
            JwtAuthenticationToken auth,
            @Parameter(description = "Ürün ID") @PathVariable UUID productId) {
        UUID userId = getCurrentUserId(auth);
        addFavoriteUseCase.handle(new AddFavoriteRequest(userId, productId));
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(null));
    }

    @Operation(summary = "Favorilerden çıkar", description = "Belirtilen ürünü kullanıcının favori listesinden kaldırır.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Ürün favorilerden çıkarıldı"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Favori bulunamadı")
    })
    @DeleteMapping("/{productId}")
    public ResponseEntity<ApiResponse<Void>> removeFavorite(
            JwtAuthenticationToken auth,
            @Parameter(description = "Ürün ID") @PathVariable UUID productId) {
        UUID userId = getCurrentUserId(auth);
        removeFavoriteUseCase.handle(new RemoveFavoriteRequest(userId, productId));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "Favori kontrolü", description = "Belirtilen ürünün kullanıcının favori listesinde olup olmadığını kontrol eder.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Favori durumu döndü")
    })
    @GetMapping("/{productId}/check")
    public ResponseEntity<ApiResponse<Boolean>> isFavorite(
            JwtAuthenticationToken auth,
            @Parameter(description = "Ürün ID") @PathVariable UUID productId) {
        UUID userId = getCurrentUserId(auth);
        boolean favorite = checkFavoriteUseCase.handle(new CheckFavoriteRequest(userId, productId));
        return ResponseEntity.ok(ApiResponse.success(favorite));
    }

    private UUID getCurrentUserId(JwtAuthenticationToken auth) {
        return UUID.fromString(auth.getToken().getClaimAsString("user_id"));
    }
}
