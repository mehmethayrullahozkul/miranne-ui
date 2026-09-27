package miranne.infra.adapter.in.rest.controller;

import miranne.domain.model.category.Category;
import miranne.domain.usecase.category.GetCategoryByIdRequest;
import miranne.domain.usecase.category.GetCategoryByIdUseCaseHandler;
import miranne.domain.usecase.category.ListMainCategoriesUseCaseHandler;
import miranne.domain.usecase.category.ListSubcategoriesRequest;
import miranne.domain.usecase.category.ListSubcategoriesUseCaseHandler;
import miranne.domain.usecase.EmptyRequest;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.CategoryResponse;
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
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Kategoriler")
public class CategoryController {

    private final ListMainCategoriesUseCaseHandler listMainCategoriesUseCase;
    private final GetCategoryByIdUseCaseHandler getCategoryByIdUseCase;
    private final ListSubcategoriesUseCaseHandler listSubcategoriesUseCase;

    @Operation(summary = "Ana kategorileri listele", description = "En üst seviye (parent'ı olmayan) tüm kategorileri döner. Kimlik doğrulama gerektirmez.")
    @SecurityRequirements
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Kategori listesi başarıyla döndü")
    })
    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getAllMainCategories() {
        List<CategoryResponse> categories = listMainCategoriesUseCase.handle(new EmptyRequest()).stream()
                .map(CategoryResponse::fromDomain)
                .toList();
        return ResponseEntity.ok(ApiResponse.success(categories));
    }

    @Operation(summary = "Kategori detayı getir", description = "Belirtilen ID'ye sahip kategorinin detay bilgisini döner.")
    @SecurityRequirements
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Kategori detayı başarıyla döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Kategori bulunamadı")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryResponse>> getById(
            @Parameter(description = "Kategori ID") @PathVariable UUID id) {
        Category category = getCategoryByIdUseCase.handle(new GetCategoryByIdRequest(id));
        return ResponseEntity.ok(ApiResponse.success(CategoryResponse.fromDomain(category)));
    }

    @Operation(summary = "Alt kategorileri listele", description = "Belirtilen üst kategorinin alt kategorilerini döner.")
    @SecurityRequirements
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Alt kategori listesi başarıyla döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Üst kategori bulunamadı")
    })
    @GetMapping("/{id}/subcategories")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getSubcategories(
            @Parameter(description = "Üst kategori ID") @PathVariable UUID id) {
        List<CategoryResponse> subcategories = listSubcategoriesUseCase.handle(new ListSubcategoriesRequest(id)).stream()
                .map(CategoryResponse::fromDomain)
                .toList();
        return ResponseEntity.ok(ApiResponse.success(subcategories));
    }
}
