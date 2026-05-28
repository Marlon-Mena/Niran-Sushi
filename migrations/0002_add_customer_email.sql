-- Migration: add email to customers
ALTER TABLE customers
ADD COLUMN IF NOT EXISTS email TEXT;

CREATE INDEX IF NOT EXISTS idx_customers_email ON customers (email);
