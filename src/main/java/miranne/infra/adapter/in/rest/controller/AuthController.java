package miranne.infra.adapter.in.rest.controller;

import miranne.domain.model.user.User;
import miranne.domain.usecase.user.RegisterUserUseCaseHandler;
import miranne.domain.usecase.user.RegisterUserRequest;
import miranne.domain.usecase.user.RequestPasswordResetRequest;
import miranne.domain.usecase.user.RequestPasswordResetUseCaseHandler;
import miranne.domain.usecase.user.ResetPasswordUseCaseHandler;
import miranne.domain.usecase.user.ResetPasswordRequest;
import miranne.infra.adapter.in.rest.dto.request.ForgotPasswordRequest;
import miranne.infra.adapter.in.rest.dto.request.PasswordResetRequest;
import miranne.infra.adapter.in.rest.dto.request.RegisterRequest;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.UserResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Kimlik Doğrulama")
public class AuthController {

    private final RegisterUserUseCaseHandler registerUserUseCase;
    private final RequestPasswordResetUseCaseHandler requestPasswordResetUseCase;
    private final ResetPasswordUseCaseHandler resetPasswordUseCase;

    @Operation(summary = "Yeni kullanıcı kaydı", description = "E-posta, telefon, ad-soyad ve şifre ile yeni bir müşteri hesabı oluşturur. Kayıt sonrası hoş geldiniz e-postası gönderilir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Kullanıcı başarıyla oluşturuldu"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Geçersiz istek verisi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Bu e-posta adresi zaten kayıtlı")
    })
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<UserResponse>> register(@Valid @RequestBody RegisterRequest request) {
        User user = registerUserUseCase.handle(new RegisterUserRequest(
                request.firstName(), request.lastName(), request.email(), request.phone(), request.password()
        ));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(UserResponse.fromDomain(user)));
    }

    @Operation(summary = "Şifre sıfırlama talebi", description = "Belirtilen e-posta adresine şifre sıfırlama bağlantısı gönderir. E-posta kayıtlı değilse bile güvenlik nedeniyle başarılı yanıt döner.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Şifre sıfırlama e-postası gönderildi")
    })
    @PostMapping("/password/forgot")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        requestPasswordResetUseCase.handle(new RequestPasswordResetRequest(request.email()));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "Şifre sıfırlama", description = "E-posta ile gönderilen token ve yeni şifre ile kullanıcının şifresini sıfırlar.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Şifre başarıyla sıfırlandı"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Geçersiz veya süresi dolmuş token")
    })
    @PostMapping("/password/reset")
    public ResponseEntity<ApiResponse<Void>> resetPassword(@Valid @RequestBody PasswordResetRequest request) {
        resetPasswordUseCase.handle(new ResetPasswordRequest(request.token(), request.newPassword()));
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
