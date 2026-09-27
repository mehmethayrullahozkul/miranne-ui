package miranne.domain.usecase.coupon;

import miranne.domain.usecase.UseCase;

public record SearchCouponsRequest(String keyword, int page, int size) implements UseCase {
}
