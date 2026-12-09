-- PrintCraft (Vajra Prints) - Order Storage Schema for Supabase Postgres
-- Run this script in the Supabase SQL Editor before switching traffic to the DB.

CREATE TABLE IF NOT EXISTS shop_orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  user_id TEXT,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address JSONB NOT NULL,
  items JSONB NOT NULL,
  subtotal NUMERIC(12, 2) NOT NULL,
  tax_amount NUMERIC(12, 2) NOT NULL,
  shipping_fee NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'PLACED',
  proof_status TEXT NOT NULL DEFAULT 'PENDING',
  proof_notes TEXT,
  proof_url TEXT,
  courier_name TEXT,
  tracking_number TEXT,
  tracking_url TEXT,
  payment_method TEXT,
  payment_id TEXT,
  payment_status TEXT,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  razorpay_signature TEXT,
  payment_error TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shop_orders_razorpay_order_id
  ON shop_orders (razorpay_order_id);

CREATE INDEX IF NOT EXISTS idx_shop_orders_user_id
  ON shop_orders (user_id);

CREATE INDEX IF NOT EXISTS idx_shop_orders_created_at
  ON shop_orders (created_at DESC);
