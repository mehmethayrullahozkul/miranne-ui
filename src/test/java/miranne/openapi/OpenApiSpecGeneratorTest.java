package miranne.openapi;

import miranne.domain.usecase.address.*;
import miranne.domain.usecase.cart.*;
import miranne.domain.usecase.category.*;
import miranne.domain.usecase.coupon.*;
import miranne.domain.usecase.dashboard.GetDashboardStatsUseCaseHandler;
import miranne.domain.usecase.favorite.*;
import miranne.domain.usecase.order.*;
import miranne.domain.usecase.payment.*;
import miranne.domain.usecase.product.*;
import miranne.domain.usecase.productimage.*;
import miranne.domain.usecase.user.*;
import miranne.domain.usecase.validation.ValidationMessageResolver;
import miranne.infra.config.OpenApiConfig;
import miranne.infra.config.RateLimitProperties;
import org.junit.jupiter.api.Test;
import org.springdoc.core.configuration.SpringDocConfiguration;
import org.springdoc.core.configuration.SpringDocSecurityConfiguration;
import org.springdoc.core.properties.SpringDocConfigProperties;
import org.springdoc.webmvc.core.configuration.SpringDocWebMvcConfiguration;
import org.springdoc.webmvc.core.configuration.MultipleOpenApiSupportConfiguration;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest
@Import({
        OpenApiConfig.class,
        SpringDocConfiguration.class,
        SpringDocConfigProperties.class,
        SpringDocWebMvcConfiguration.class,
        MultipleOpenApiSupportConfiguration.class,
        SpringDocSecurityConfiguration.class,
        RateLimitProperties.class,
        ValidationMessageResolver.class
})
@AutoConfigureMockMvc(addFilters = false)
@TestPropertySource(properties = {
        "spring.security.oauth2.authorizationserver.issuer=http://localhost:8080"
})
class OpenApiSpecGeneratorTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean private JwtDecoder jwtDecoder;

    // User
    @MockBean private RegisterUserUseCaseHandler registerUserUseCase;
    @MockBean private GetUserByIdUseCaseHandler getUserByIdUseCase;
    @MockBean private GetUserByEmailUseCaseHandler getUserByEmailUseCase;
    @MockBean private UpdateUserProfileUseCaseHandler updateUserProfileUseCase;
    @MockBean private ChangePasswordUseCaseHandler changePasswordUseCase;
    @MockBean private RequestPasswordResetUseCaseHandler requestPasswordResetUseCase;
    @MockBean private ResetPasswordUseCaseHandler resetPasswordUseCase;

    // Address
    @MockBean private AddAddressUseCaseHandler addAddressUseCase;
    @MockBean private UpdateAddressUseCaseHandler updateAddressUseCase;
    @MockBean private DeleteAddressUseCaseHandler deleteAddressUseCase;
    @MockBean private ListUserAddressesUseCaseHandler listUserAddressesUseCase;
    @MockBean private SetDefaultAddressUseCaseHandler setDefaultAddressUseCase;

    // Product
    @MockBean private CreateProductUseCaseHandler createProductUseCase;
    @MockBean private UpdateProductUseCaseHandler updateProductUseCase;
    @MockBean private DeleteProductUseCaseHandler deleteProductUseCase;
    @MockBean private GetProductByIdUseCaseHandler getProductByIdUseCase;
    @MockBean private GetProductBySlugUseCaseHandler getProductBySlugUseCase;
    @MockBean private SearchProductsUseCaseHandler searchProductsUseCase;
    @MockBean private UpdateProductStockUseCaseHandler updateProductStockUseCase;

    // ProductImage
    @MockBean private UploadProductImageUseCaseHandler uploadProductImageUseCase;
    @MockBean private DeleteProductImageUseCaseHandler deleteProductImageUseCase;
    @MockBean private ReorderProductImagesUseCaseHandler reorderProductImagesUseCase;
    @MockBean private SetPrimaryProductImageUseCaseHandler setPrimaryProductImageUseCase;

    // Category
    @MockBean private CreateCategoryUseCaseHandler createCategoryUseCase;
    @MockBean private UpdateCategoryUseCaseHandler updateCategoryUseCase;
    @MockBean private DeleteCategoryUseCaseHandler deleteCategoryUseCase;
    @MockBean private GetCategoryByIdUseCaseHandler getCategoryByIdUseCase;
    @MockBean private ListMainCategoriesUseCaseHandler listMainCategoriesUseCase;
    @MockBean private ListSubcategoriesUseCaseHandler listSubcategoriesUseCase;

    // Cart
    @MockBean private GetCartUseCaseHandler getCartUseCase;
    @MockBean private AddCartItemUseCaseHandler addCartItemUseCase;
    @MockBean private UpdateCartItemQuantityUseCaseHandler updateCartItemQuantityUseCase;
    @MockBean private RemoveCartItemUseCaseHandler removeCartItemUseCase;
    @MockBean private ClearCartUseCaseHandler clearCartUseCase;

    // Order
    @MockBean private CreateAuthenticatedOrderUseCaseHandler createAuthenticatedOrderUseCase;
    @MockBean private CreateGuestOrderUseCaseHandler createGuestOrderUseCase;
    @MockBean private GetOrderByIdUseCaseHandler getOrderByIdUseCase;
    @MockBean private GetOrderByNumberUseCaseHandler getOrderByNumberUseCase;
    @MockBean private ListUserOrdersUseCaseHandler listUserOrdersUseCase;
    @MockBean private SearchOrdersUseCaseHandler searchOrdersUseCase;
    @MockBean private UpdateOrderStatusUseCaseHandler updateOrderStatusUseCase;
    @MockBean private SetCargoTrackingUseCaseHandler setCargoTrackingUseCase;

    // Coupon
    @MockBean private CreateCouponUseCaseHandler createCouponUseCase;
    @MockBean private UpdateCouponUseCaseHandler updateCouponUseCase;
    @MockBean private DeactivateCouponUseCaseHandler deactivateCouponUseCase;
    @MockBean private GetCouponByCodeUseCaseHandler getCouponByCodeUseCase;
    @MockBean private ValidateCouponUseCaseHandler validateCouponUseCase;
    @MockBean private ApplyCouponUseCaseHandler applyCouponUseCase;
    @MockBean private AssignCouponToUsersUseCaseHandler assignCouponToUsersUseCase;
    @MockBean private RevokeCouponFromUserUseCaseHandler revokeCouponFromUserUseCase;
    @MockBean private ListCouponAssignmentsUseCaseHandler listCouponAssignmentsUseCase;
    @MockBean private SearchCouponsUseCaseHandler searchCouponsUseCase;

    // Payment
    @MockBean private InitializePaymentUseCaseHandler initializePaymentUseCase;
    @MockBean private HandlePaymentCallbackUseCaseHandler handlePaymentCallbackUseCase;
    @MockBean private GetPaymentByOrderIdUseCaseHandler getPaymentByOrderIdUseCase;

    // Favorite
    @MockBean private AddFavoriteUseCaseHandler addFavoriteUseCase;
    @MockBean private RemoveFavoriteUseCaseHandler removeFavoriteUseCase;
    @MockBean private ListFavoritesUseCaseHandler listFavoritesUseCase;
    @MockBean private CheckFavoriteUseCaseHandler checkFavoriteUseCase;

    // Dashboard
    @MockBean private GetDashboardStatsUseCaseHandler getDashboardStatsUseCase;

    @Test
    void generateOpenApiYaml() throws Exception {
        String yaml = mockMvc.perform(get("/v3/api-docs.yaml"))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString(StandardCharsets.UTF_8);

        Path outputDir = Path.of("docs");
        Files.createDirectories(outputDir);
        Files.writeString(outputDir.resolve("openapi.yaml"), yaml);

        String json = mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString(StandardCharsets.UTF_8);

        Files.writeString(outputDir.resolve("openapi.json"), json);
    }
}
