package miranne.infra.adapter.in.rest.controller.admin;

import miranne.domain.model.category.Category;
import miranne.domain.usecase.category.CreateCategoryUseCaseHandler;
import miranne.domain.usecase.category.DeleteCategoryRequest;
import miranne.domain.usecase.category.DeleteCategoryUseCaseHandler;
import miranne.domain.usecase.category.GetCategoryByIdRequest;
import miranne.domain.usecase.category.GetCategoryByIdUseCaseHandler;
import miranne.domain.usecase.category.UpdateCategoryUseCaseHandler;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.CategoryResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
@RequestMapping("/api/v1/admin/categories")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Admin - Kategori Yönetimi")
public class AdminCategoryController {

    private final CreateCategoryUseCaseHandler createCategoryUseCase;
    private final UpdateCategoryUseCaseHandler updateCategoryUseCase;
    private final DeleteCategoryUseCaseHandler deleteCategoryUseCase;
    private final GetCategoryByIdUseCaseHandler getCategoryByIdUseCase;

    @Operation(summary = "Yeni kategori oluştur", description = "Yeni bir kategori oluşturur. parentId belirtilirse alt kategori olarak oluşturulur. Maksimum 3 seviye derinlik desteklenir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Kategori başarıyla oluşturuldu"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Maksimum derinlik aşıldı veya geçersiz veri")
    })
    @PostMapping
    public ResponseEntity<ApiResponse<CategoryResponse>> create(
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.CreateCategoryRequest request) {
        Category category = createCategoryUseCase.handle(
                new miranne.domain.usecase.category.CreateCategoryRequest(
                        request.name(), request.parentId(), request.imageUrl(), request.displayOrder()
                )
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(CategoryResponse.fromDomain(category)));
    }

    @Operation(summary = "Kategori güncelle", description = "Mevcut kategorinin ad, görsel, sıralama ve aktiflik bilgilerini günceller.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Kategori başarıyla güncellendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Kategori bulunamadı")
    })
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryResponse>> update(
            @Parameter(description = "Kategori ID") @PathVariable UUID id,
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.UpdateCategoryRequest request) {
        Category category = updateCategoryUseCase.handle(
                new miranne.domain.usecase.category.UpdateCategoryRequest(
                        id, request.name(), request.imageUrl(), request.displayOrder(), request.active()
                )
        );
        return ResponseEntity.ok(ApiResponse.success(CategoryResponse.fromDomain(category)));
    }

    @Operation(summary = "Kategori sil", description = "Belirtilen kategoriyi siler. Alt kategorisi veya ürünü varsa silinmez.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Kategori başarıyla silindi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Alt kategorisi veya ürünü var, silinemez"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Kategori bulunamadı")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@Parameter(description = "Kategori ID") @PathVariable UUID id) {
        deleteCategoryUseCase.handle(new DeleteCategoryRequest(id));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "Kategori detayı getir (admin)", description = "ID ile kategori detay bilgisini getirir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Kategori detayı başarıyla döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Kategori bulunamadı")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryResponse>> getById(@Parameter(description = "Kategori ID") @PathVariable UUID id) {
        Category category = getCategoryByIdUseCase.handle(new GetCategoryByIdRequest(id));
        return ResponseEntity.ok(ApiResponse.success(CategoryResponse.fromDomain(category)));
    }
}
