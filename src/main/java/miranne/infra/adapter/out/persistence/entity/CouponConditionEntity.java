package miranne.infra.adapter.out.persistence.entity;

import miranne.domain.model.common.CouponConditionType;
import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "coupon_conditions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CouponConditionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "coupon_id", nullable = false)
    private CouponEntity coupon;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private CouponConditionType type;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String value;
}
