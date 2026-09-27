CREATE TABLE payments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id                UUID NOT NULL UNIQUE REFERENCES orders(id),
    external_payment_id     VARCHAR(255),
    amount                  NUMERIC(12,2) NOT NULL,
    currency                VARCHAR(3) NOT NULL DEFAULT 'TRY',
    status                  VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    payment_method          VARCHAR(50),
    paid_at                 TIMESTAMPTZ,
    raw_provider_response   JSONB,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_external_id ON payments(external_payment_id);
