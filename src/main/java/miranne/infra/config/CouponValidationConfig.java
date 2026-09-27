package miranne.infra.config;

import miranne.domain.model.coupon.validation.CouponConditionValidator;
import miranne.domain.model.coupon.validation.CouponValidationChain;
import miranne.domain.model.coupon.validation.validators.CategorySpecificValidator;
import miranne.domain.model.coupon.validation.validators.FirstOrderOnlyValidator;
import miranne.domain.model.coupon.validation.validators.MaxUsagePerUserValidator;
import miranne.domain.model.coupon.validation.validators.MinOrderAmountValidator;
import miranne.domain.model.coupon.validation.validators.MinProductCountValidator;
import miranne.domain.model.coupon.validation.validators.UserSpecificValidator;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class CouponValidationConfig {

    @Bean
    public CouponValidationChain couponValidationChain() {
        List<CouponConditionValidator> validators = List.of(
                new MinOrderAmountValidator(),
                new MinProductCountValidator(),
                new CategorySpecificValidator(),
                new UserSpecificValidator(),
                new FirstOrderOnlyValidator(),
                new MaxUsagePerUserValidator()
        );
        return new CouponValidationChain(validators);
    }
}
