package miranne.infra.adapter.in.rest.controller.admin;

import miranne.domain.usecase.dashboard.DashboardStats;
import miranne.domain.usecase.EmptyRequest;
import miranne.domain.usecase.dashboard.GetDashboardStatsUseCaseHandler;
import miranne.infra.adapter.in.rest.dto.response.ApiResponse;
import miranne.infra.adapter.in.rest.dto.response.DashboardStatsResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Admin - Dashboard")
public class AdminDashboardController {

    private final GetDashboardStatsUseCaseHandler getDashboardStatsUseCase;

    @Operation(summary = "Dashboard istatistiklerini getir", description = "Toplam sipariş sayısı, bekleyen siparişler, günlük/haftalık/aylık gelir ve düşük stok uyarılarını döner. ADMIN rolü gerektirir.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "İstatistikler başarıyla döndü")
    })
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getStats() {
        DashboardStats stats = getDashboardStatsUseCase.handle(new EmptyRequest());
        return ResponseEntity.ok(ApiResponse.success(DashboardStatsResponse.fromDomain(stats)));
    }
}
