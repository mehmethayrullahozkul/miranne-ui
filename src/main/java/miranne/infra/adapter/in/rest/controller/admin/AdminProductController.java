package miranne.infra.adapter.in.rest.controller.admin;

import miranne.domain.model.common.Money;
import miranne.domain.model.product.Product;
import miranne.domain.usecase.product.CreateProductUseCaseHandler;
import miranne.domain.usecase.product.DeleteProductRequest;
import miranne.domain.usecase.product.DeleteProductUseCaseHandler;
import miranne.domain.usecase.product.GetProductByIdRequest;
import miranne.domain.usecase.product.GetProductByIdUseCaseHandler;
import miranne.domain.usecase.product.UpdateProductStockRequest;
import miranne.domain.usecase.product.UpdateProductStockUseCaseHandler;
import miranne.domain.usecase.product.UpdateProductUseCaseHandler;
import miranne.domain.usecase.productimage.DeleteProductImageRequest;
import miranne.domain.usecase.productimage.DeleteProductImageUseCaseHandler;
import miranne.domain.usecase.productimage.ReorderProductImagesRequest;
import miranne.domain.usecase.productimage.ReorderProductImagesUseCaseHandler;
import miranne.domain.usecase.productimage.SetPrimaryProductImageRequest;
import miranne.domain.usecase.productimage.SetPrimaryProductImageUseCaseHandler;
import miranne.domain.usecase.productimage.UploadProductImageRequest;
import miranne.domain.usecase.productimage.UploadProductImageUseCaseHandler;
import miranne.infra.adapter.in.rest.dto.request.ProductImageReorderRequest;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.ProductResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/products")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Admin - Ürün Yönetimi")
public class AdminProductController {

    private final CreateProductUseCaseHandler createProductUseCase;
    private final UpdateProductUseCaseHandler updateProductUseCase;
    private final DeleteProductUseCaseHandler deleteProductUseCase;
    private final GetProductByIdUseCaseHandler getProductByIdUseCase;
    private final UpdateProductStockUseCaseHandler updateProductStockUseCase;
    private final UploadProductImageUseCaseHandler uploadProductImageUseCase;
    private final DeleteProductImageUseCaseHandler deleteProductImageUseCase;
    private final ReorderProductImagesUseCaseHandler reorderProductImagesUseCase;
    private final SetPrimaryProductImageUseCaseHandler setPrimaryProductImageUseCase;

    @Operation(summary = "Yeni ürün oluştur", description = "Yeni bir ürün kaydı oluşturur. Slug otomatik üretilir. ADMIN rolü gerektirir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Ürün başarıyla oluşturuldu"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Geçersiz istek verisi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Bu SKU zaten mevcut")
    })
    @PostMapping
    public ResponseEntity<ApiResponse<ProductResponse>> create(
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.CreateProductRequest request) {
        Product product = createProductUseCase.handle(
                new miranne.domain.usecase.product.CreateProductRequest(
                        request.name(), request.description(), request.sku(),
                        Money.of(request.price()), request.discountPercentage(),
                        request.categoryId(), request.active(), request.featured()
                )
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(ProductResponse.fromDomain(product)));
    }

    @Operation(summary = "Ürün güncelle", description = "Mevcut ürünün bilgilerini günceller.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Ürün başarıyla güncellendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Ürün bulunamadı")
    })
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductResponse>> update(
            @Parameter(description = "Ürün ID") @PathVariable UUID id,
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.UpdateProductRequest request) {
        Product product = updateProductUseCase.handle(
                new miranne.domain.usecase.product.UpdateProductRequest(
                        id, request.name(), request.description(), request.sku(),
                        Money.of(request.price()), request.discountPercentage(),
                        request.categoryId(), request.active(), request.featured()
                )
        );
        return ResponseEntity.ok(ApiResponse.success(ProductResponse.fromDomain(product)));
    }

    @Operation(summary = "Ürün sil", description = "Belirtilen ürünü kalıcı olarak siler.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Ürün başarıyla silindi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Ürün bulunamadı")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@Parameter(description = "Ürün ID") @PathVariable UUID id) {
        deleteProductUseCase.handle(new DeleteProductRequest(id));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "Ürün detayı getir (admin)", description = "ID ile ürün detay bilgisini getirir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Ürün detayı başarıyla döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Ürün bulunamadı")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductResponse>> getById(@Parameter(description = "Ürün ID") @PathVariable UUID id) {
        Product product = getProductByIdUseCase.handle(new GetProductByIdRequest(id));
        return ResponseEntity.ok(ApiResponse.success(ProductResponse.fromDomain(product)));
    }

    @Operation(summary = "Stok güncelle", description = "Ürünün stok miktarını ve stok durumunu günceller.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Stok başarıyla güncellendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Ürün bulunamadı")
    })
    @PatchMapping("/{id}/stock")
    public ResponseEntity<ApiResponse<Void>> updateStock(
            @Parameter(description = "Ürün ID") @PathVariable UUID id,
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.UpdateStockRequest request) {
        updateProductStockUseCase.handle(new UpdateProductStockRequest(id, request.quantity(), request.status()));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "Ürün görseli yükle", description = "Ürüne yeni bir görsel yükler. MinIO'ya kaydedilir. Desteklenen formatlar: JPEG, PNG, WebP.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Görsel başarıyla yüklendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Ürün bulunamadı")
    })
    @PostMapping(value = "/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Void>> uploadImage(
            @Parameter(description = "Ürün ID") @PathVariable UUID id,
            @Parameter(description = "Yüklenecek görsel dosyası") @RequestParam("file") MultipartFile file,
            @Parameter(description = "Görsel alternatif metni (SEO ve erişilebilirlik için)") @RequestParam(value = "altText", required = false) String altText) throws IOException {
        uploadProductImageUseCase.handle(new UploadProductImageRequest(id, file.getBytes(), file.getContentType(), altText));
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(null));
    }

    @Operation(summary = "Ürün görseli sil", description = "Belirtilen görseli üründen ve MinIO'dan kalıcı olarak siler.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Görsel başarıyla silindi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Ürün veya görsel bulunamadı")
    })
    @DeleteMapping("/{id}/images/{imageId}")
    public ResponseEntity<ApiResponse<Void>> deleteImage(
            @Parameter(description = "Ürün ID") @PathVariable UUID id,
            @Parameter(description = "Görsel ID") @PathVariable UUID imageId) {
        deleteProductImageUseCase.handle(new DeleteProductImageRequest(id, imageId));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "Görsel sıralamasını değiştir", description = "Ürün görsellerinin görüntülenme sırasını günceller. Tüm görsel ID'leri yeni sırayla gönderilmelidir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Sıralama başarıyla güncellendi")
    })
    @PutMapping("/{id}/images/reorder")
    public ResponseEntity<ApiResponse<Void>> reorderImages(
            @Parameter(description = "Ürün ID") @PathVariable UUID id,
            @Valid @RequestBody ProductImageReorderRequest request) {
        reorderProductImagesUseCase.handle(new ReorderProductImagesRequest(id, request.imageIds()));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "Ana görsel belirle", description = "Belirtilen görseli ürünün ana (birincil) görseli olarak ayarlar.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Ana görsel başarıyla güncellendi")
    })
    @PatchMapping("/{id}/images/{imageId}/primary")
    public ResponseEntity<ApiResponse<Void>> setPrimaryImage(
            @Parameter(description = "Ürün ID") @PathVariable UUID id,
            @Parameter(description = "Görsel ID") @PathVariable UUID imageId) {
        setPrimaryProductImageUseCase.handle(new SetPrimaryProductImageRequest(id, imageId));
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
