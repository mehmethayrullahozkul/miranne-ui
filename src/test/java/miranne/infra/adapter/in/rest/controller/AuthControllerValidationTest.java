package miranne.infra.adapter.in.rest.controller;

import miranne.domain.usecase.user.RegisterUserUseCaseHandler;
import miranne.domain.usecase.user.RequestPasswordResetUseCaseHandler;
import miranne.domain.usecase.user.ResetPasswordUseCaseHandler;
import miranne.domain.usecase.validation.ValidationMessageResolver;
import miranne.infra.config.RateLimitProperties;
import miranne.infra.config.ValidationConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import({ValidationConfig.class, ValidationMessageResolver.class, RateLimitProperties.class})
class AuthControllerValidationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private RegisterUserUseCaseHandler registerUserUseCase;

    @MockitoBean
    private RequestPasswordResetUseCaseHandler requestPasswordResetUseCase;

    @MockitoBean
    private ResetPasswordUseCaseHandler resetPasswordUseCase;

    @Test
    void registerWithBlankPasswordReturnsTurkishValidationMessage() throws Exception {
        String requestBody = """
                {
                  "firstName": "Ahmet",
                  "lastName": "Yılmaz",
                  "email": "ahmet@example.com",
                  "phone": "+905551234567",
                  "password": ""
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.message", containsString("Şifre boş olamaz")));
    }
}
