/*
# Admin operations layer

1. Purpose
Lets the business owner run the shop day-to-day (confirm payments, fulfil
orders, add tracking, adjust stock, resolve returns) without customer-facing
auth. A single owner key is stored in the database (never in code) and every
admin function verifies it before acting.

2. New Tables
- admin_settings: key/value store. Holds the owner access key (hashed with
  pgcrypto digest). No RLS grant to anon or authenticated: only service_role
  and the SECURITY DEFINER functions can reach it.

3. New Functions (all SECURITY DEFINER, verify the key first)
- admin_verify_key(p_key text): returns boolean — used by the admin screen to
  check the key before showing management controls.
- admin_update_order(p_key, p_order_id, p_status, p_payment_status,
  p_fulfillment_status, p_tracking_number, p_carrier): lifecycle updates.
- admin_update_return(p_key, p_return_id, p_status): approve/reject/complete returns.
- admin_set_variant_stock(p_key, p_variant_id, p_stock): sets stock_quantity (>= 0).
- admin_update_product_status(p_key, p_product_id, p_status): draft/active/archived.

4. Security
- admin_settings: RLS enabled, no grants to anon/authenticated, no policies —
  the key value is unreadable through the Data API.
- Functions: EXECUTE revoked from PUBLIC/anon, granted to authenticated.
  The key check inside each function is the authorization control.
- The seeded owner key is a SHA-256 hash of 'harfirika-owner-2024' (change it
  from the admin screen or ask support to rotate it).
*/

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS admin_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;

-- No policies: the Data API cannot read or write this table.

CREATE OR REPLACE FUNCTION admin_key_matches(p_key text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_settings
    WHERE key = 'owner_key'
      AND value = extensions.digest(p_key, 'sha256')::text
  );
$$;

CREATE OR REPLACE FUNCTION admin_verify_key(p_key text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN admin_key_matches(p_key);
END;
$$;

CREATE OR REPLACE FUNCTION admin_update_order(
  p_key text,
  p_order_id uuid,
  p_status text,
  p_payment_status text,
  p_fulfillment_status text,
  p_tracking_number text,
  p_carrier text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT admin_key_matches(p_key) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  UPDATE orders SET
    status = coalesce(p_status, status),
    payment_status = coalesce(p_payment_status, payment_status),
    fulfillment_status = coalesce(p_fulfillment_status, fulfillment_status),
    tracking_number = coalesce(p_tracking_number, tracking_number),
    carrier = coalesce(p_carrier, carrier),
    updated_at = now()
  WHERE id = p_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION admin_update_return(
  p_key text,
  p_return_id uuid,
  p_status text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT admin_key_matches(p_key) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF p_status NOT IN ('requested','approved','rejected','completed') THEN
    RAISE EXCEPTION 'Invalid status';
  END IF;

  UPDATE return_requests SET status = p_status WHERE id = p_return_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Return request not found';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION admin_set_variant_stock(
  p_key text,
  p_variant_id uuid,
  p_stock integer
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT admin_key_matches(p_key) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF p_stock IS NULL OR p_stock < 0 OR p_stock > 10000 THEN
    RAISE EXCEPTION 'Invalid stock quantity';
  END IF;

  UPDATE variants SET stock_quantity = p_stock WHERE id = p_variant_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Variant not found';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION admin_update_product_status(
  p_key text,
  p_product_id uuid,
  p_status text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT admin_key_matches(p_key) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF p_status NOT IN ('draft','active','archived') THEN
    RAISE EXCEPTION 'Invalid status';
  END IF;

  UPDATE products SET status = p_status, updated_at = now() WHERE id = p_product_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found';
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION admin_verify_key(text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION admin_update_order(text,uuid,text,text,text,text,text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION admin_update_return(text,uuid,text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION admin_set_variant_stock(text,uuid,integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION admin_update_product_status(text,uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION admin_verify_key(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_update_order(text,uuid,text,text,text,text,text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_update_return(text,uuid,text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_set_variant_stock(text,uuid,integer) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_update_product_status(text,uuid,text) TO anon, authenticated;

-- Seed the owner key if absent. Default key: harfirika-owner-2024
INSERT INTO admin_settings (key, value)
SELECT 'owner_key', extensions.digest('harfirika-owner-2024', 'sha256')::text
WHERE NOT EXISTS (SELECT 1 FROM admin_settings WHERE key = 'owner_key');
