package miranne.infra.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.Operation;
import io.swagger.v3.oas.models.PathItem;
import io.swagger.v3.oas.models.Paths;
import io.swagger.v3.oas.models.headers.Header;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.media.ObjectSchema;
import io.swagger.v3.oas.models.media.Schema;
import io.swagger.v3.oas.models.media.StringSchema;
import io.swagger.v3.oas.models.parameters.Parameter;
import io.swagger.v3.oas.models.parameters.RequestBody;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.responses.ApiResponses;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.tags.Tag;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    private static final String TAG_OAUTH2 = "OAuth2 - Yetkilendirme Sunucusu";
    private static final String MEDIA_JSON = "application/json";
    private static final String MEDIA_FORM = "application/x-www-form-urlencoded";

    @Bean
    public OpenAPI almiraOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Almira E-Ticaret API")
                        .description("Almira e-ticaret platformu backend REST API dokümantasyonu. "
                                + "Kullanıcı yönetimi, ürün kataloğu, sepet, sipariş, ödeme, kupon ve admin paneli endpointlerini içerir. "
                                + "OAuth2 Authorization Code + PKCE akışı ile kimlik doğrulama yapılır.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Almira Geliştirme Ekibi")
                                .email("hayrullahozkul1@gmail.com"))
                        .license(new License()
                                .name("Özel Lisans")))
                .components(new Components()
                        .addSecuritySchemes("bearer-jwt", new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("OAuth2 Authorization Server'dan alınan JWT token. "
                                        + "Token içinde 'user_id' ve 'scope' claim'leri bulunur."))
                        .addSecuritySchemes("oauth2-pkce", new SecurityScheme()
                                .type(SecurityScheme.Type.OAUTH2)
                                .description("PKCE destekli Authorization Code akışı. "
                                        + "İstemciler: almira-admin (admin scope), almira-storefront (kullanıcı scope).")
                                .flows(new io.swagger.v3.oas.models.security.OAuthFlows()
                                        .authorizationCode(new io.swagger.v3.oas.models.security.OAuthFlow()
                                                .authorizationUrl("/oauth2/authorize")
                                                .tokenUrl("/oauth2/token")
                                                .scopes(new io.swagger.v3.oas.models.security.Scopes()
                                                        .addString("openid", "OpenID Connect kimlik bilgileri")
                                                        .addString("profile", "Kullanıcı profil bilgileri")
                                                        .addString("admin", "Yönetici yetkileri"))))))
                .addSecurityItem(new SecurityRequirement().addList("bearer-jwt"))
                .paths(oAuth2Paths())
                .tags(List.of(
                        new Tag().name(TAG_OAUTH2).description("Spring Authorization Server tarafından sağlanan OAuth2 endpoint'leri. "
                                + "PKCE destekli Authorization Code akışı kullanılır. "
                                + "İstemciler: almira-admin, almira-storefront."),
                        new Tag().name("Kimlik Doğrulama").description("Kayıt, giriş ve şifre işlemleri"),
                        new Tag().name("Kullanıcı Profili").description("Kullanıcı profil bilgileri ve adres yönetimi"),
                        new Tag().name("Ürünler").description("Ürün listeleme ve arama (herkese açık)"),
                        new Tag().name("Kategoriler").description("Kategori listeleme ve alt kategoriler (herkese açık)"),
                        new Tag().name("Sepet").description("Alışveriş sepeti işlemleri"),
                        new Tag().name("Siparişler").description("Sipariş oluşturma, listeleme ve takip"),
                        new Tag().name("Kuponlar").description("Kupon doğrulama ve uygulama"),
                        new Tag().name("Ödeme").description("Ödeme başlatma, 3D Secure callback ve sorgulama"),
                        new Tag().name("Favoriler").description("Favori ürün ekleme, çıkarma ve listeleme"),
                        new Tag().name("Admin - Ürün Yönetimi").description("Ürün CRUD işlemleri, stok ve görsel yönetimi (ADMIN rolü gerektirir)"),
                        new Tag().name("Admin - Kategori Yönetimi").description("Kategori CRUD işlemleri (ADMIN rolü gerektirir)"),
                        new Tag().name("Admin - Sipariş Yönetimi").description("Sipariş durumu güncelleme ve kargo takip (ADMIN rolü gerektirir)"),
                        new Tag().name("Admin - Kupon Yönetimi").description("Kupon CRUD, kullanıcıya atama ve iptal (ADMIN rolü gerektirir)"),
                        new Tag().name("Admin - Kullanıcı Yönetimi").description("Kullanıcı bilgilerini görüntüleme (ADMIN rolü gerektirir)"),
                        new Tag().name("Admin - Dashboard").description("Yönetim paneli istatistikleri (ADMIN rolü gerektirir)")
                ));
    }

    private Paths oAuth2Paths() {
        Paths paths = new Paths();
        paths.addPathItem("/oauth2/authorize", authorizeEndpoint());
        paths.addPathItem("/oauth2/token", tokenEndpoint());
        paths.addPathItem("/oauth2/revoke", revokeEndpoint());
        paths.addPathItem("/oauth2/introspect", introspectEndpoint());
        paths.addPathItem("/oauth2/jwks", jwksEndpoint());
        paths.addPathItem("/.well-known/openid-configuration", discoveryEndpoint());
        return paths;
    }

    private PathItem authorizeEndpoint() {
        return new PathItem().get(new Operation()
                .addTagsItem(TAG_OAUTH2)
                .summary("Yetkilendirme başlat (Authorization Code + PKCE)")
                .description("OAuth2 Authorization Code akışını başlatır. "
                        + "Kullanıcı giriş sayfasına yönlendirilir, başarılı giriş sonrası redirect_uri'ye authorization code ile geri dönülür. "
                        + "PKCE zorunludur (code_challenge ve code_challenge_method parametreleri gereklidir).")
                .operationId("oauth2Authorize")
                .addParametersItem(new Parameter().name("response_type").in("query").required(true)
                        .schema(new StringSchema()._enum(List.of("code")))
                        .description("Yanıt tipi, her zaman 'code' olmalıdır"))
                .addParametersItem(new Parameter().name("client_id").in("query").required(true)
                        .schema(new StringSchema()._enum(List.of("almira-admin", "almira-storefront")))
                        .description("İstemci kimliği"))
                .addParametersItem(new Parameter().name("redirect_uri").in("query").required(true)
                        .schema(new StringSchema())
                        .description("Yetkilendirme sonrası yönlendirme adresi. "
                                + "almira-admin: http://localhost:3000/callback, "
                                + "almira-storefront: http://localhost:3001/callback"))
                .addParametersItem(new Parameter().name("scope").in("query").required(true)
                        .schema(new StringSchema().example("openid profile"))
                        .description("İstenen yetkiler (openid, profile, admin)"))
                .addParametersItem(new Parameter().name("state").in("query").required(false)
                        .schema(new StringSchema())
                        .description("CSRF koruması için rastgele değer, yanıtta aynen döner"))
                .addParametersItem(new Parameter().name("code_challenge").in("query").required(true)
                        .schema(new StringSchema())
                        .description("PKCE code challenge değeri (code_verifier'ın SHA-256 hash'i, Base64URL encoded)"))
                .addParametersItem(new Parameter().name("code_challenge_method").in("query").required(true)
                        .schema(new StringSchema()._enum(List.of("S256")))
                        .description("PKCE challenge metodu, her zaman 'S256' olmalıdır"))
                .responses(new ApiResponses()
                        .addApiResponse("302", new ApiResponse()
                                .description("Kullanıcı giriş sayfasına yönlendirilir. "
                                        + "Başarılı giriş sonrası redirect_uri'ye ?code=xxx&state=yyy parametreleri ile dönülür.")
                                .addHeaderObject("Location", new Header()
                                        .description("Yönlendirme adresi")
                                        .schema(new StringSchema())))
                        .addApiResponse("400", new ApiResponse().description("Geçersiz parametre (client_id, redirect_uri vb.)"))
                        .addApiResponse("401", new ApiResponse().description("Kullanıcı kimlik doğrulaması başarısız")))
                .security(List.of()));
    }

    @SuppressWarnings("rawtypes")
    private PathItem tokenEndpoint() {
        Schema tokenRequestSchema = new ObjectSchema()
                .addProperty("grant_type", new StringSchema()
                        ._enum(List.of("authorization_code", "refresh_token"))
                        .description("Yetkilendirme türü"))
                .addProperty("code", new StringSchema()
                        .description("Authorization code (/oauth2/authorize'dan alınan). grant_type=authorization_code için zorunlu"))
                .addProperty("redirect_uri", new StringSchema()
                        .description("authorize isteğindeki ile aynı redirect_uri. grant_type=authorization_code için zorunlu"))
                .addProperty("client_id", new StringSchema()
                        ._enum(List.of("almira-admin", "almira-storefront"))
                        .description("İstemci kimliği"))
                .addProperty("code_verifier", new StringSchema()
                        .description("PKCE code verifier (authorize isteğinde gönderilen code_challenge'ın orijinal değeri). "
                                + "grant_type=authorization_code için zorunlu"))
                .addProperty("refresh_token", new StringSchema()
                        .description("Yenileme token'ı. grant_type=refresh_token için zorunlu"))
                .addRequiredItem("grant_type")
                .addRequiredItem("client_id");

        Schema tokenResponseSchema = new ObjectSchema()
                .addProperty("access_token", new StringSchema().description("JWT erişim token'ı (15 dakika geçerli)"))
                .addProperty("refresh_token", new StringSchema().description("Yenileme token'ı (7 gün geçerli, tek kullanımlık)"))
                .addProperty("token_type", new StringSchema().description("Token tipi, her zaman 'Bearer'").example("Bearer"))
                .addProperty("expires_in", new Schema<>().type("integer").description("Token geçerlilik süresi (saniye)").example(900))
                .addProperty("scope", new StringSchema().description("Verilen yetkiler").example("openid profile"))
                .addProperty("id_token", new StringSchema().description("OpenID Connect ID token (JWT)"));

        return new PathItem().post(new Operation()
                .addTagsItem(TAG_OAUTH2)
                .summary("Token al veya yenile")
                .description("Authorization code ile access token alır veya mevcut refresh token ile yeni token çifti üretir. "
                        + "Access token 15 dakika, refresh token 7 gün geçerlidir. "
                        + "Refresh token tek kullanımlıktır — her kullanımda yeni bir refresh token döner.")
                .operationId("oauth2Token")
                .requestBody(new RequestBody()
                        .required(true)
                        .description("Token isteği parametreleri (form-urlencoded)")
                        .content(new Content().addMediaType(MEDIA_FORM,
                                new MediaType().schema(tokenRequestSchema))))
                .responses(new ApiResponses()
                        .addApiResponse("200", new ApiResponse()
                                .description("Token başarıyla oluşturuldu")
                                .content(new Content().addMediaType(MEDIA_JSON,
                                        new MediaType().schema(tokenResponseSchema))))
                        .addApiResponse("400", new ApiResponse()
                                .description("Geçersiz istek (yanlış grant_type, süresi dolmuş code, geçersiz code_verifier vb.)"))
                        .addApiResponse("401", new ApiResponse()
                                .description("İstemci kimlik doğrulaması başarısız")))
                .security(List.of()));
    }

    @SuppressWarnings("rawtypes")
    private PathItem revokeEndpoint() {
        Schema revokeSchema = new ObjectSchema()
                .addProperty("token", new StringSchema().description("İptal edilecek access veya refresh token"))
                .addProperty("token_type_hint", new StringSchema()
                        ._enum(List.of("access_token", "refresh_token"))
                        .description("Token tipi ipucu (opsiyonel, performans için önerilir)"))
                .addProperty("client_id", new StringSchema()
                        ._enum(List.of("almira-admin", "almira-storefront"))
                        .description("İstemci kimliği"))
                .addRequiredItem("token")
                .addRequiredItem("client_id");

        return new PathItem().post(new Operation()
                .addTagsItem(TAG_OAUTH2)
                .summary("Token iptal et")
                .description("Bir access token veya refresh token'ı iptal eder. "
                        + "Çıkış (logout) işlemi için kullanılır. "
                        + "Token geçersiz veya zaten iptal edilmişse bile 200 döner (RFC 7009).")
                .operationId("oauth2Revoke")
                .requestBody(new RequestBody()
                        .required(true)
                        .content(new Content().addMediaType(MEDIA_FORM,
                                new MediaType().schema(revokeSchema))))
                .responses(new ApiResponses()
                        .addApiResponse("200", new ApiResponse().description("Token başarıyla iptal edildi"))
                        .addApiResponse("400", new ApiResponse().description("Geçersiz istek")))
                .security(List.of()));
    }

    @SuppressWarnings("rawtypes")
    private PathItem introspectEndpoint() {
        Schema introspectRequest = new ObjectSchema()
                .addProperty("token", new StringSchema().description("Sorgulanacak token"))
                .addProperty("token_type_hint", new StringSchema()
                        ._enum(List.of("access_token", "refresh_token"))
                        .description("Token tipi ipucu"))
                .addProperty("client_id", new StringSchema()
                        ._enum(List.of("almira-admin", "almira-storefront"))
                        .description("İstemci kimliği"))
                .addRequiredItem("token")
                .addRequiredItem("client_id");

        Schema introspectResponse = new ObjectSchema()
                .addProperty("active", new Schema<>().type("boolean").description("Token geçerli mi?"))
                .addProperty("scope", new StringSchema().description("Token yetkileri"))
                .addProperty("client_id", new StringSchema().description("Token'ın ait olduğu istemci"))
                .addProperty("token_type", new StringSchema().description("Token tipi"))
                .addProperty("exp", new Schema<>().type("integer").description("Son geçerlilik zamanı (Unix timestamp)"))
                .addProperty("iat", new Schema<>().type("integer").description("Oluşturulma zamanı (Unix timestamp)"))
                .addProperty("sub", new StringSchema().description("Kullanıcı kimliği (user_id)"));

        return new PathItem().post(new Operation()
                .addTagsItem(TAG_OAUTH2)
                .summary("Token sorgula (introspection)")
                .description("Bir token'ın geçerli olup olmadığını ve detaylarını sorgular (RFC 7662). "
                        + "Backend servisleri tarafından token doğrulama için kullanılabilir.")
                .operationId("oauth2Introspect")
                .requestBody(new RequestBody()
                        .required(true)
                        .content(new Content().addMediaType(MEDIA_FORM,
                                new MediaType().schema(introspectRequest))))
                .responses(new ApiResponses()
                        .addApiResponse("200", new ApiResponse()
                                .description("Token bilgileri")
                                .content(new Content().addMediaType(MEDIA_JSON,
                                        new MediaType().schema(introspectResponse))))
                        .addApiResponse("401", new ApiResponse().description("İstemci kimlik doğrulaması başarısız")))
                .security(List.of()));
    }

    private PathItem jwksEndpoint() {
        @SuppressWarnings("rawtypes")
        Schema jwksResponse = new ObjectSchema()
                .addProperty("keys", new Schema<>().type("array")
                        .description("RSA public key listesi (JWK formatında)")
                        .items(new ObjectSchema()
                                .addProperty("kty", new StringSchema().description("Anahtar tipi").example("RSA"))
                                .addProperty("e", new StringSchema().description("RSA public exponent (Base64URL)"))
                                .addProperty("kid", new StringSchema().description("Anahtar kimliği (Key ID)"))
                                .addProperty("n", new StringSchema().description("RSA modulus (Base64URL)"))));

        return new PathItem().get(new Operation()
                .addTagsItem(TAG_OAUTH2)
                .summary("JSON Web Key Set (JWKS)")
                .description("JWT imzalarını doğrulamak için kullanılan RSA public key'leri döner. "
                        + "Resource server'lar bu endpoint'ten aldıkları key ile access token'ların imzasını doğrular.")
                .operationId("oauth2Jwks")
                .responses(new ApiResponses()
                        .addApiResponse("200", new ApiResponse()
                                .description("JWK Set")
                                .content(new Content().addMediaType(MEDIA_JSON,
                                        new MediaType().schema(jwksResponse)))))
                .security(List.of()));
    }

    private PathItem discoveryEndpoint() {
        @SuppressWarnings("rawtypes")
        Schema discoveryResponse = new ObjectSchema()
                .addProperty("issuer", new StringSchema().description("Token yayıncısı (issuer)").example("http://localhost:8080"))
                .addProperty("authorization_endpoint", new StringSchema().description("Yetkilendirme endpoint'i").example("http://localhost:8080/oauth2/authorize"))
                .addProperty("token_endpoint", new StringSchema().description("Token endpoint'i").example("http://localhost:8080/oauth2/token"))
                .addProperty("jwks_uri", new StringSchema().description("JWKS endpoint'i").example("http://localhost:8080/oauth2/jwks"))
                .addProperty("revocation_endpoint", new StringSchema().description("Token iptal endpoint'i").example("http://localhost:8080/oauth2/revoke"))
                .addProperty("introspection_endpoint", new StringSchema().description("Token sorgulama endpoint'i").example("http://localhost:8080/oauth2/introspect"))
                .addProperty("subject_types_supported", new Schema<>().type("array").items(new StringSchema()))
                .addProperty("id_token_signing_alg_values_supported", new Schema<>().type("array").items(new StringSchema()))
                .addProperty("scopes_supported", new Schema<>().type("array").items(new StringSchema()))
                .addProperty("response_types_supported", new Schema<>().type("array").items(new StringSchema()))
                .addProperty("grant_types_supported", new Schema<>().type("array").items(new StringSchema()))
                .addProperty("code_challenge_methods_supported", new Schema<>().type("array").items(new StringSchema()));

        return new PathItem().get(new Operation()
                .addTagsItem(TAG_OAUTH2)
                .summary("OpenID Connect Discovery")
                .description("OAuth2/OpenID Connect yapılandırma bilgilerini döner (RFC 8414). "
                        + "İstemciler bu endpoint üzerinden tüm diğer endpoint adreslerini ve desteklenen özellikleri öğrenebilir.")
                .operationId("openidConfiguration")
                .responses(new ApiResponses()
                        .addApiResponse("200", new ApiResponse()
                                .description("Sunucu yapılandırma bilgileri")
                                .content(new Content().addMediaType(MEDIA_JSON,
                                        new MediaType().schema(discoveryResponse)))))
                .security(List.of()));
    }
}
