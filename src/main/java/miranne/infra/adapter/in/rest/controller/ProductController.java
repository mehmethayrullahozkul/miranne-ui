package miranne.infra.adapter.in.rest.controller;

import miranne.domain.model.common.PageResult;
import miranne.domain.model.product.Product;
import miranne.domain.usecase.product.GetProductBySlugRequest;
import miranne.domain.usecase.product.GetProductBySlugUseCaseHandler;
import miranne.domain.usecase.product.SearchProductsRequest;
import miranne.domain.usecase.product.SearchProductsUseCaseHandler;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.PageResponse;
import miranne.infra.adapter.in.rest.dto.response.ProductResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Ürünler")
public class ProductController {

    private final SearchProductsUseCaseHandler searchProductsUseCase;
    private final GetProductBySlugUseCaseHandler getProductBySlugUseCase;

    @Operation(summary = "Ürün arama ve listeleme", description = "Anahtar kelime ve/veya kategori bazlı ürün arar. Sayfalama destekler. Kimlik doğrulama gerektirmez.")
    @SecurityRequirements
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Ürün listesi başarıyla döndü")
    })
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ProductResponse>>> search(
            @Parameter(description = "Arama anahtar kelimesi (ürün adı veya açıklamasında arar)") @RequestParam(required = false) String keyword,
            @Parameter(description = "Kategori ID'si ile filtreleme") @RequestParam(required = false) UUID categoryId,
            @Parameter(description = "Sayfa numarası (0'dan başlar)", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Sayfa başına ürün sayısı", example = "20") @RequestParam(defaultValue = "20") int size) {
        PageResult<Product> result = searchProductsUseCase.handle(new SearchProductsRequest(keyword, categoryId, page, size));
        PageResponse<ProductResponse> pageResponse = new PageResponse<>(
                result.content().stream().map(ProductResponse::fromDomain).toList(),
                result.page(),
                result.size(),
                result.totalElements(),
                result.totalPages()
        );
        return ResponseEntity.ok(ApiResponse.success(pageResponse));
    }

    @Operation(summary = "Slug ile ürün detayı", description = "URL-dostu slug değeri ile ürün detay bilgisini getirir. Kimlik doğrulama gerektirmez.")
    @SecurityRequirements
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Ürün detayı başarıyla döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Ürün bulunamadı")
    })
    @GetMapping("/{slug}")
    public ResponseEntity<ApiResponse<ProductResponse>> getBySlug(
            @Parameter(description = "Ürün slug değeri", example = "samsung-galaxy-s24") @PathVariable String slug) {
        Product product = getProductBySlugUseCase.handle(new GetProductBySlugRequest(slug));
        return ResponseEntity.ok(ApiResponse.success(ProductResponse.fromDomain(product)));
    }
}
