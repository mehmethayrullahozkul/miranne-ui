package miranne.infra.adapter.out.persistence.entity;

import miranne.domain.model.common.OrderStatus;
import miranne.domain.model.common.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "order_number", nullable = false, unique = true, length = 30)
    private String orderNumber;

    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "guest_first_name", length = 100)
    private String guestFirstName;

    @Column(name = "guest_last_name", length = 100)
    private String guestLastName;

    @Column(name = "guest_email")
    private String guestEmail;

    @Column(name = "guest_phone", length = 20)
    private String guestPhone;

    @Column(name = "ship_full_name", nullable = false, length = 200)
    private String shipFullName;

    @Column(name = "ship_phone", nullable = false, length = 20)
    private String shipPhone;

    @Column(name = "ship_city", nullable = false, length = 100)
    private String shipCity;

    @Column(name = "ship_district", nullable = false, length = 100)
    private String shipDistrict;

    @Column(name = "ship_neighborhood", length = 100)
    private String shipNeighborhood;

    @Column(name = "ship_address_line", nullable = false, columnDefinition = "TEXT")
    private String shipAddressLine;

    @Column(name = "ship_postal_code", length = 10)
    private String shipPostalCode;

    @Column(name = "bill_full_name", length = 200)
    private String billFullName;

    @Column(name = "bill_phone", length = 20)
    private String billPhone;

    @Column(name = "bill_city", length = 100)
    private String billCity;

    @Column(name = "bill_district", length = 100)
    private String billDistrict;

    @Column(name = "bill_neighborhood", length = 100)
    private String billNeighborhood;

    @Column(name = "bill_address_line", columnDefinition = "TEXT")
    private String billAddressLine;

    @Column(name = "bill_postal_code", length = 10)
    private String billPostalCode;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "discount_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal discountAmount;

    @Column(name = "shipping_cost", nullable = false, precision = 12, scale = 2)
    private BigDecimal shippingCost;

    @Column(name = "total_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalAmount;

    @Column(nullable = false, length = 3)
    private String currency;

    @Column(name = "coupon_id")
    private UUID couponId;

    @Column(name = "coupon_code", length = 50)
    private String couponCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private OrderStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 20)
    private PaymentStatus paymentStatus;

    @Column(name = "cargo_tracking_link", length = 500)
    private String cargoTrackingLink;

    @Column(name = "cargo_company", length = 100)
    private String cargoCompany;

    @Column(name = "gift_wrapping", nullable = false)
    private boolean giftWrapping;

    @Column(name = "gift_note", columnDefinition = "TEXT")
    private String giftNote;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<OrderItemEntity> orderItems = new ArrayList<>();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<OrderStatusHistoryEntity> statusHistory = new ArrayList<>();
}
