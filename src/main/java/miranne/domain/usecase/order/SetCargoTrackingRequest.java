package miranne.domain.usecase.order;

import miranne.domain.usecase.UseCase;

import java.util.UUID;

public record SetCargoTrackingRequest(UUID orderId, String trackingLink, String cargoCompany) implements UseCase {
}
