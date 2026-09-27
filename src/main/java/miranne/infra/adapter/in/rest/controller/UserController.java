package miranne.infra.adapter.in.rest.controller;

import miranne.domain.model.user.Address;
import miranne.domain.model.user.User;
import miranne.domain.usecase.address.AddAddressRequest;
import miranne.domain.usecase.address.AddAddressUseCaseHandler;
import miranne.domain.usecase.address.DeleteAddressRequest;
import miranne.domain.usecase.address.DeleteAddressUseCaseHandler;
import miranne.domain.usecase.address.ListUserAddressesRequest;
import miranne.domain.usecase.address.ListUserAddressesUseCaseHandler;
import miranne.domain.usecase.address.SetDefaultAddressRequest;
import miranne.domain.usecase.address.SetDefaultAddressUseCaseHandler;
import miranne.domain.usecase.address.UpdateAddressRequest;
import miranne.domain.usecase.address.UpdateAddressUseCaseHandler;
import miranne.domain.usecase.user.GetUserByIdRequest;
import miranne.domain.usecase.user.GetUserByIdUseCaseHandler;
import miranne.domain.usecase.user.UpdateUserProfileRequest;
import miranne.domain.usecase.user.UpdateUserProfileUseCaseHandler;
import miranne.infra.adapter.in.rest.dto.request.SaveAddressRequest;
import miranne.infra.adapter.in.rest.dto.response.AddressResponse;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.UserResponse;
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
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/users/me")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Kullanıcı Profili")
public class UserController {

    private final GetUserByIdUseCaseHandler getUserByIdUseCase;
    private final UpdateUserProfileUseCaseHandler updateUserProfileUseCase;
    private final miranne.domain.usecase.user.ChangePasswordUseCaseHandler changePasswordUseCase;
    private final ListUserAddressesUseCaseHandler listUserAddressesUseCase;
    private final AddAddressUseCaseHandler addAddressUseCase;
    private final UpdateAddressUseCaseHandler updateAddressUseCase;
    private final DeleteAddressUseCaseHandler deleteAddressUseCase;
    private final SetDefaultAddressUseCaseHandler setDefaultAddressUseCase;

    @Operation(summary = "Profil bilgilerini getir", description = "Giriş yapmış kullanıcının profil bilgilerini döner.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Profil bilgileri başarıyla döndü"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Kimlik doğrulama gerekli")
    })
    @GetMapping
    public ResponseEntity<ApiResponse<UserResponse>> getProfile(JwtAuthenticationToken auth) {
        UUID userId = getCurrentUserId(auth);
        User user = getUserByIdUseCase.handle(new GetUserByIdRequest(userId));
        return ResponseEntity.ok(ApiResponse.success(UserResponse.fromDomain(user)));
    }

    @Operation(summary = "Profil bilgilerini güncelle", description = "Kullanıcının ad, soyad ve telefon bilgilerini günceller.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Profil başarıyla güncellendi")
    })
    @PutMapping
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
            JwtAuthenticationToken auth,
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.UpdateProfileRequest request) {
        UUID userId = getCurrentUserId(auth);
        User user = updateUserProfileUseCase.handle(new UpdateUserProfileRequest(
                userId, request.firstName(), request.lastName(), request.phone()
        ));
        return ResponseEntity.ok(ApiResponse.success(UserResponse.fromDomain(user)));
    }

    @Operation(summary = "Şifre değiştir", description = "Mevcut şifreyi doğrulayarak yeni şifre belirler.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Şifre başarıyla değiştirildi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Mevcut şifre hatalı")
    })
    @PutMapping("/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            JwtAuthenticationToken auth,
            @Valid @RequestBody miranne.infra.adapter.in.rest.dto.request.ChangePasswordRequest request) {
        UUID userId = getCurrentUserId(auth);
        changePasswordUseCase.handle(new miranne.domain.usecase.user.ChangePasswordRequest(
                userId, request.currentPassword(), request.newPassword()
        ));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "Adresleri listele", description = "Kullanıcının kayıtlı tüm adreslerini listeler.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Adres listesi başarıyla döndü")
    })
    @GetMapping("/addresses")
    public ResponseEntity<ApiResponse<List<AddressResponse>>> getAddresses(JwtAuthenticationToken auth) {
        UUID userId = getCurrentUserId(auth);
        List<AddressResponse> addresses = listUserAddressesUseCase.handle(new ListUserAddressesRequest(userId)).stream()
                .map(AddressResponse::fromDomain)
                .toList();
        return ResponseEntity.ok(ApiResponse.success(addresses));
    }

    @Operation(summary = "Yeni adres ekle", description = "Kullanıcıya yeni bir teslimat/fatura adresi ekler. isDefault true ise diğer adresler varsayılan olmaktan çıkarılır.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Adres başarıyla eklendi")
    })
    @PostMapping("/addresses")
    public ResponseEntity<ApiResponse<AddressResponse>> addAddress(
            JwtAuthenticationToken auth,
            @Valid @RequestBody SaveAddressRequest request) {
        UUID userId = getCurrentUserId(auth);
        Address address = addAddressUseCase.handle(new AddAddressRequest(
                userId, request.title(), request.fullName(), request.phone(),
                request.city(), request.district(), request.neighborhood(),
                request.addressLine(), request.postalCode(), request.isDefault()
        ));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(AddressResponse.fromDomain(address)));
    }

    @Operation(summary = "Adres güncelle", description = "Belirtilen adresin bilgilerini günceller.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Adres başarıyla güncellendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Adres bulunamadı")
    })
    @PutMapping("/addresses/{addressId}")
    public ResponseEntity<ApiResponse<AddressResponse>> updateAddress(
            JwtAuthenticationToken auth,
            @Parameter(description = "Adres ID") @PathVariable UUID addressId,
            @Valid @RequestBody SaveAddressRequest request) {
        UUID userId = getCurrentUserId(auth);
        Address address = updateAddressUseCase.handle(new UpdateAddressRequest(
                userId, addressId, request.title(), request.fullName(), request.phone(),
                request.city(), request.district(), request.neighborhood(),
                request.addressLine(), request.postalCode(), request.isDefault()
        ));
        return ResponseEntity.ok(ApiResponse.success(AddressResponse.fromDomain(address)));
    }

    @Operation(summary = "Adres sil", description = "Belirtilen adresi kalıcı olarak siler.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Adres başarıyla silindi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Adres bulunamadı")
    })
    @DeleteMapping("/addresses/{addressId}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(
            JwtAuthenticationToken auth,
            @Parameter(description = "Adres ID") @PathVariable UUID addressId) {
        UUID userId = getCurrentUserId(auth);
        deleteAddressUseCase.handle(new DeleteAddressRequest(userId, addressId));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @Operation(summary = "Varsayılan adres belirle", description = "Belirtilen adresi varsayılan adres olarak işaretler, diğer adresler varsayılan olmaktan çıkar.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Varsayılan adres güncellendi"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Adres bulunamadı")
    })
    @PatchMapping("/addresses/{addressId}/default")
    public ResponseEntity<ApiResponse<Void>> setDefaultAddress(
            JwtAuthenticationToken auth,
            @Parameter(description = "Adres ID") @PathVariable UUID addressId) {
        UUID userId = getCurrentUserId(auth);
        setDefaultAddressUseCase.handle(new SetDefaultAddressRequest(userId, addressId));
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    private UUID getCurrentUserId(JwtAuthenticationToken auth) {
        return UUID.fromString(auth.getToken().getClaimAsString("user_id"));
    }
}
