CREATE TABLE coupons (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code                VARCHAR(50) NOT NULL UNIQUE,
    description         TEXT,
    discount_type       VARCHAR(20) NOT NULL,
    discount_value      NUMERIC(12,2) NOT NULL,
    max_discount_amount NUMERIC(12,2),
    assignment_type     VARCHAR(20) NOT NULL DEFAULT 'ALL_USERS',
    max_total_usage     INT NOT NULL DEFAULT 0,
    current_usage_count INT NOT NULL DEFAULT 0,
    max_usage_per_user  INT NOT NULL DEFAULT 1,
    valid_from          TIMESTAMPTZ NOT NULL,
    valid_until         TIMESTAMPTZ NOT NULL,
    active              BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_coupons_code ON coupons(code);

CREATE TABLE coupon_conditions (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coupon_id   UUID NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
    type        VARCHAR(30) NOT NULL,
    value       TEXT NOT NULL
);

CREATE INDEX idx_coupon_conditions_coupon_id ON coupon_conditions(coupon_id);

CREATE TABLE coupon_user_assignments (
    coupon_id   UUID NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    assigned_by UUID REFERENCES users(id),
    PRIMARY KEY (coupon_id, user_id)
);

CREATE TABLE coupon_usages (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coupon_id   UUID NOT NULL REFERENCES coupons(id),
    user_id     UUID,
    order_id    UUID NOT NULL,
    used_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_coupon_usages_coupon_user ON coupon_usages(coupon_id, user_id);
