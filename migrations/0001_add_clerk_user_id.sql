-- Migration: add clerk_user_id to customers
ALTER TABLE customers
ADD COLUMN IF NOT EXISTS clerk_user_id TEXT;

-- Optional index for faster lookup
CREATE INDEX IF NOT EXISTS idx_customers_clerk_user_id ON customers (clerk_user_id);
