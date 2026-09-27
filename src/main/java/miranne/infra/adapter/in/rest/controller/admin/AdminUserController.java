package miranne.infra.adapter.in.rest.controller.admin;

import miranne.domain.model.user.User;
import miranne.domain.usecase.user.GetUserByIdRequest;
import miranne.domain.usecase.user.GetUserByIdUseCaseHandler;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.UserResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/users")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Admin - Kullanıcı Yönetimi")
public class AdminUserController {

    private final GetUserByIdUseCaseHandler getUserByIdUseCase;

    @Operation(summary = "Kullanıcı bilgisi getir", description = "ID ile kullanıcının profil bilgilerini döner. ADMIN rolü gerektirir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Kullanıcı bilgisi başarıyla döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Kullanıcı bulunamadı")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> getById(@Parameter(description = "Kullanıcı ID") @PathVariable UUID id) {
        User user = getUserByIdUseCase.handle(new GetUserByIdRequest(id));
        return ResponseEntity.ok(ApiResponse.success(UserResponse.fromDomain(user)));
    }
}
