CREATE TABLE IF NOT EXISTS app_users (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  game TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS app_sessions_user_id_idx
ON app_sessions (user_id);

CREATE INDEX IF NOT EXISTS app_sessions_expires_at_idx
ON app_sessions (expires_at);

CREATE TABLE IF NOT EXISTS contact_leads (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  game TEXT NOT NULL,
  service TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS contact_leads_created_at_idx
ON contact_leads (created_at);

CREATE TABLE IF NOT EXISTS quotes (
  id UUID PRIMARY KEY,
  service_key TEXT NOT NULL,
  game TEXT NOT NULL,
  current_tier TEXT NOT NULL,
  current_division TEXT NOT NULL,
  current_label TEXT NOT NULL,
  target_tier TEXT NOT NULL,
  target_division TEXT NOT NULL,
  target_label TEXT NOT NULL,
  queue_value TEXT NOT NULL,
  queue_label TEXT NOT NULL,
  coupon_code TEXT,
  coupon_applied BOOLEAN NOT NULL DEFAULT FALSE,
  invalid_selection BOOLEAN NOT NULL DEFAULT FALSE,
  steps INTEGER NOT NULL DEFAULT 0,
  subtotal DECIMAL(10, 2) NOT NULL,
  discount DECIMAL(10, 2) NOT NULL,
  discount_rate DECIMAL(5, 4) NOT NULL,
  total DECIMAL(10, 2) NOT NULL,
  source_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS quotes_service_key_idx
ON quotes (service_key);

CREATE INDEX IF NOT EXISTS quotes_created_at_idx
ON quotes (created_at);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY,
  quote_id UUID NOT NULL UNIQUE REFERENCES quotes(id) ON DELETE RESTRICT,
  user_id UUID REFERENCES app_users(id) ON DELETE SET NULL,
  service_key TEXT NOT NULL,
  game TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  source_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS orders_user_id_idx
ON orders (user_id);

CREATE INDEX IF NOT EXISTS orders_quote_id_idx
ON orders (quote_id);

CREATE INDEX IF NOT EXISTS orders_created_at_idx
ON orders (created_at);

CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  user_id UUID REFERENCES app_users(id) ON DELETE SET NULL,
  provider TEXT NOT NULL,
  billing_type TEXT NOT NULL DEFAULT 'PIX',
  status TEXT NOT NULL DEFAULT 'pending',
  amount DECIMAL(10, 2) NOT NULL,
  payer_name TEXT NOT NULL,
  payer_email TEXT NOT NULL,
  payer_cpf_cnpj TEXT NOT NULL,
  payer_phone TEXT,
  provider_customer_id TEXT,
  provider_payment_id TEXT UNIQUE,
  pix_code TEXT,
  pix_qr_code_base64 TEXT,
  pix_expires_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  last_webhook_event TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS payments_order_id_idx
ON payments (order_id);

CREATE INDEX IF NOT EXISTS payments_user_id_idx
ON payments (user_id);

CREATE INDEX IF NOT EXISTS payments_status_idx
ON payments (status);

CREATE INDEX IF NOT EXISTS payments_created_at_idx
ON payments (created_at);
