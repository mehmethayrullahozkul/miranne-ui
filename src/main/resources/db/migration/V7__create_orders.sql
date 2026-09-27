CREATE TABLE orders (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number        VARCHAR(30) NOT NULL UNIQUE,
    user_id             UUID REFERENCES users(id),
    guest_first_name    VARCHAR(100),
    guest_last_name     VARCHAR(100),
    guest_email         VARCHAR(255),
    guest_phone         VARCHAR(20),
    ship_full_name      VARCHAR(200) NOT NULL,
    ship_phone          VARCHAR(20) NOT NULL,
    ship_city           VARCHAR(100) NOT NULL,
    ship_district       VARCHAR(100) NOT NULL,
    ship_neighborhood   VARCHAR(100),
    ship_address_line   TEXT NOT NULL,
    ship_postal_code    VARCHAR(10),
    bill_full_name      VARCHAR(200),
    bill_phone          VARCHAR(20),
    bill_city           VARCHAR(100),
    bill_district       VARCHAR(100),
    bill_neighborhood   VARCHAR(100),
    bill_address_line   TEXT,
    bill_postal_code    VARCHAR(10),
    subtotal            NUMERIC(12,2) NOT NULL,
    discount_amount     NUMERIC(12,2) NOT NULL DEFAULT 0,
    shipping_cost       NUMERIC(12,2) NOT NULL DEFAULT 0,
    total_amount        NUMERIC(12,2) NOT NULL,
    currency            VARCHAR(3) NOT NULL DEFAULT 'TRY',
    coupon_id           UUID,
    coupon_code         VARCHAR(50),
    status              VARCHAR(30) NOT NULL DEFAULT 'PENDING_PAYMENT',
    payment_status      VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    cargo_tracking_link VARCHAR(500),
    cargo_company       VARCHAR(100),
    gift_wrapping       BOOLEAN NOT NULL DEFAULT FALSE,
    gift_note           TEXT,
    notes               TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_created_at ON orders(created_at);

CREATE TABLE order_items (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id      UUID NOT NULL REFERENCES products(id),
    product_name    VARCHAR(500) NOT NULL,
    unit_price      NUMERIC(12,2) NOT NULL,
    currency        VARCHAR(3) NOT NULL DEFAULT 'TRY',
    quantity        INT NOT NULL CHECK (quantity > 0),
    subtotal        NUMERIC(12,2) NOT NULL
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);

CREATE TABLE order_status_history (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    from_status     VARCHAR(30),
    to_status       VARCHAR(30) NOT NULL,
    changed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    changed_by      UUID REFERENCES users(id),
    note            TEXT
);

CREATE INDEX idx_order_status_history_order_id ON order_status_history(order_id);
