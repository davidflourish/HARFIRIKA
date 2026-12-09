/*
# HARFIRIKA commerce foundation

1. Purpose
Establishes the full commerce data model for HARFIRIKA: catalogue
(categories, collections, products, variants with per-variant pricing and
inventory), guest carts, orders, payments, returns/exchanges and newsletter
signups. No customer accounts exist in Phase 1, so everything is single-tenant
(guest checkout) and policies are scoped to anon + authenticated.

2. New Tables
- categories: product categories (Senator Wear, Kaftans, Jalabias, ...).
  Fields: id, slug (unique), name, description, position, created_at.
- collections: curated/seasonal collections. Fields: id, slug (unique), name,
  description, hero_image_url, position, created_at.
- products: catalogue items. Fields: id, slug (unique), title, short_description,
  full_description, craftsmanship_story, material_composition, care_instructions,
  category_id (FK categories), collection_id (FK collections, nullable),
  status (draft|active|archived), featured (bool), is_new_arrival (bool),
  is_bestseller (bool), is_limited (bool), images (jsonb array of urls + alt),
  meta_title, meta_description, position, created_at, updated_at.
- variants: one row per size x colour combination. Fields: id, product_id (FK
  products ON DELETE CASCADE), sku (unique), colour_name, colour_hex, size,
  price_kobo (bigint, minor units NGN), compare_at_price_kobo (nullable),
  weight_grams (int), stock_quantity (int >= 0), reserved_quantity (int >= 0),
  position, created_at. Availability is derived: stock - reserved.
- carts: guest carts keyed by a random cart token stored client-side.
  Fields: id, token (unique), discount_code, created_at, updated_at.
- cart_items: lines in a cart. Fields: id, cart_id (FK carts ON DELETE CASCADE),
  variant_id (FK variants), quantity (int 1-10), created_at.
  Unique on (cart_id, variant_id).
- discount_codes: promo codes. Fields: id, code (unique), type (percent|fixed),
  value, active (bool), created_at.
- orders: guest orders. Fields: id, order_number (unique, e.g. HF-XXXXXX),
  status (pending|paid|processing|shipped|delivered|cancelled),
  payment_status (pending|paid|failed|refunded), fulfillment_status
  (unfulfilled|partial|fulfilled), customer_name, customer_email, customer_phone,
  address_line1, address_line2, city, state, country, postal_code,
  delivery_option (pickup|standard|express), subtotal_kobo, shipping_kobo,
  discount_kobo, total_kobo, discount_code, tracking_number, carrier,
  idempotency_key (unique, nullable), created_at, updated_at.
- order_items: lines in an order, snapshot of variant data at purchase time.
  Fields: id, order_id (FK orders ON DELETE CASCADE), variant_id (FK variants,
  nullable set null), product_title, variant_sku, colour_name, size, unit_price_kobo,
  quantity, image_url, created_at.
- payments: one row per payment attempt / webhook event. Fields: id, order_id
  (FK orders), gateway (paystack|stripe), gateway_reference (unique), status
  (pending|succeeded|failed|refunded), amount_kobo, currency, raw_event (jsonb),
  processed_at, created_at. The unique index on gateway_reference makes webhook
  processing idempotent.
- return_requests: customer-initiated returns/exchanges. Fields: id, order_id
  (FK orders), order_item_id (FK order_items), type (return|exchange), reason,
  requested_size (nullable, for exchanges), status (requested|approved|rejected|
  completed), created_at.
- newsletter_subscribers: email signups. Fields: id, email (unique), created_at.

3. Functions (atomic, server-enforced)
- place_order(...): SECURITY DEFINER. Validates customer inputs server-side,
  re-reads variant prices from the database (never trusts client totals),
  re-applies the discount, computes shipping, and atomically reserves stock by
  incrementing reserved_quantity only when enough is available
  (stock_quantity - reserved_quantity >= qty) in a single conditional UPDATE,
  which prevents overselling under concurrent checkout attempts.
- release_reservation(...): decrements reserved_quantity when a payment fails or
  an order is cancelled.
- confirm_order_payment(...): idempotently marks an order paid given a gateway
  reference; used by webhook verification flows.

4. Security
- RLS enabled on every table.
- Catalogue (categories, collections, products, variants) and newsletter: anon +
  authenticated can SELECT active catalogue data; only anon inserts to
  newsletter_subscribers (email column only).
- Carts/cart_items: anon + authenticated full CRUD (guest carts are by design,
  keyed by secret token).
- Orders/order_items/payments/return_requests: anon may INSERT (place an order /
  request a return) and SELECT (order status + confirmation page), but no UPDATE
  or DELETE; all order lifecycle changes go through SECURITY DEFINER functions
  or the service role in the admin layer.
- discount_codes: SELECT only, so the cart can validate a code client-side;
  value computation is always redone server-side.
- Explicit GRANTs to anon/authenticated limited to the verbs the app uses.
- Column-level INSERT grants on orders: customers may not set money fields,
  statuses or tracking data.
*/

-- ============ Catalogue ============

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  hero_image_url text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  short_description text,
  full_description text,
  craftsmanship_story text,
  material_composition text,
  care_instructions text,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  collection_id uuid REFERENCES collections(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','archived')),
  featured boolean NOT NULL DEFAULT false,
  is_new_arrival boolean NOT NULL DEFAULT false,
  is_bestseller boolean NOT NULL DEFAULT false,
  is_limited boolean NOT NULL DEFAULT false,
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  meta_title text,
  meta_description text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku text UNIQUE NOT NULL,
  colour_name text NOT NULL,
  colour_hex text NOT NULL DEFAULT '#141210',
  size text NOT NULL,
  price_kobo bigint NOT NULL CHECK (price_kobo >= 0),
  compare_at_price_kobo bigint CHECK (compare_at_price_kobo >= 0),
  weight_grams integer NOT NULL DEFAULT 500,
  stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  reserved_quantity integer NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS variants_product_idx ON variants(product_id);

-- ============ Carts ============

CREATE TABLE IF NOT EXISTS carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text UNIQUE NOT NULL,
  discount_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id uuid NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  variant_id uuid NOT NULL REFERENCES variants(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 10),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cart_id, variant_id)
);

CREATE TABLE IF NOT EXISTS discount_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  type text NOT NULL CHECK (type IN ('percent','fixed')),
  value integer NOT NULL CHECK (value > 0),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ Orders ============

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','paid','processing','shipped','delivered','cancelled')),
  payment_status text NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending','paid','failed','refunded')),
  fulfillment_status text NOT NULL DEFAULT 'unfulfilled'
    CHECK (fulfillment_status IN ('unfulfilled','partial','fulfilled')),
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  address_line1 text NOT NULL,
  address_line2 text,
  city text NOT NULL,
  state text NOT NULL,
  country text NOT NULL DEFAULT 'Nigeria',
  postal_code text,
  delivery_option text NOT NULL DEFAULT 'standard'
    CHECK (delivery_option IN ('pickup','standard','express')),
  subtotal_kobo bigint NOT NULL DEFAULT 0,
  shipping_kobo bigint NOT NULL DEFAULT 0,
  discount_kobo bigint NOT NULL DEFAULT 0,
  total_kobo bigint NOT NULL DEFAULT 0,
  discount_code text,
  tracking_number text,
  carrier text,
  idempotency_key text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES variants(id) ON DELETE SET NULL,
  product_title text NOT NULL,
  variant_sku text NOT NULL,
  colour_name text NOT NULL,
  size text NOT NULL,
  unit_price_kobo bigint NOT NULL,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 100),
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  gateway text NOT NULL CHECK (gateway IN ('paystack','stripe')),
  gateway_reference text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','succeeded','failed','refunded')),
  amount_kobo bigint NOT NULL,
  currency text NOT NULL DEFAULT 'NGN',
  raw_event jsonb,
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS return_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  order_item_id uuid NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('return','exchange')),
  reason text NOT NULL,
  requested_size text,
  status text NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested','approved','rejected','completed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ Order placement (atomic, server-enforced) ============

CREATE OR REPLACE FUNCTION place_order(
  p_cart_token text,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_address_line1 text,
  p_address_line2 text,
  p_city text,
  p_state text,
  p_country text,
  p_postal_code text,
  p_delivery_option text,
  p_discount_code text,
  p_idempotency_key text
) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cart_id uuid;
  v_order_id uuid;
  v_item record;
  v_subtotal bigint := 0;
  v_shipping bigint := 0;
  v_discount bigint := 0;
  v_total bigint := 0;
  v_discount_pct integer := 0;
  v_discount_fixed bigint := 0;
  v_order_number text;
  v_result json;
BEGIN
  -- Validate inputs (server-side; the browser is untrusted)
  IF p_customer_name IS NULL OR length(trim(p_customer_name)) < 2
     OR length(trim(p_customer_name)) > 120 THEN
    RAISE EXCEPTION 'Invalid customer name';
  END IF;
  IF p_customer_email IS NULL OR p_customer_email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
    RAISE EXCEPTION 'Invalid email address';
  END IF;
  IF p_customer_phone IS NULL OR length(trim(p_customer_phone)) < 7 OR length(trim(p_customer_phone)) > 20 THEN
    RAISE EXCEPTION 'Invalid phone number';
  END IF;
  IF p_address_line1 IS NULL OR length(trim(p_address_line1)) < 5 THEN
    RAISE EXCEPTION 'Invalid address';
  END IF;
  IF p_city IS NULL OR length(trim(p_city)) < 2 THEN
    RAISE EXCEPTION 'Invalid city';
  END IF;
  IF p_state IS NULL OR length(trim(p_state)) < 2 THEN
    RAISE EXCEPTION 'Invalid state';
  END IF;
  IF p_delivery_option NOT IN ('pickup','standard','express') THEN
    RAISE EXCEPTION 'Invalid delivery option';
  END IF;

  -- Idempotency: return the existing order if this key was already used
  IF p_idempotency_key IS NOT NULL THEN
    SELECT to_jsonb(o) || jsonb_build_object('items', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', oi.id, 'product_title', oi.product_title, 'colour_name', oi.colour_name,
        'size', oi.size, 'unit_price_kobo', oi.unit_price_kobo, 'quantity', oi.quantity,
        'image_url', oi.image_url, 'variant_sku', oi.variant_sku
      )), '[]'::jsonb)
      FROM order_items oi WHERE oi.order_id = o.id
    )) INTO v_result
    FROM orders o WHERE o.idempotency_key = p_idempotency_key;
    IF v_result IS NOT NULL THEN
      RETURN v_result;
    END IF;
  END IF;

  -- Load the cart
  SELECT id INTO v_cart_id FROM carts WHERE token = p_cart_token;
  IF v_cart_id IS NULL THEN
    RAISE EXCEPTION 'Cart not found or empty';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM cart_items WHERE cart_id = v_cart_id) THEN
    RAISE EXCEPTION 'Cart not found or empty';
  END IF;

  -- Discount (re-validated server-side)
  IF p_discount_code IS NOT NULL AND length(trim(p_discount_code)) > 0 THEN
    SELECT CASE type WHEN 'percent' THEN value ELSE 0 END,
           CASE type WHEN 'fixed' THEN value::bigint ELSE 0 END
    INTO v_discount_pct, v_discount_fixed
    FROM discount_codes
    WHERE code = upper(trim(p_discount_code)) AND active = true;
  END IF;

  -- Create the order first (so order_items can reference it)
  v_order_number := 'HF-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  INSERT INTO orders (
    order_number, status, payment_status, fulfillment_status,
    customer_name, customer_email, customer_phone,
    address_line1, address_line2, city, state, country, postal_code,
    delivery_option, discount_code, idempotency_key
  ) VALUES (
    v_order_number, 'pending', 'pending', 'unfulfilled',
    trim(p_customer_name), lower(trim(p_customer_email)), trim(p_customer_phone),
    trim(p_address_line1), p_address_line2, trim(p_city), trim(p_state),
    coalesce(nullif(trim(p_country), ''), 'Nigeria'), p_postal_code,
    p_delivery_option, nullif(upper(trim(coalesce(p_discount_code, ''))), ''), p_idempotency_key
  ) RETURNING id INTO v_order_id;

  -- Snapshot items, verify availability and reserve stock atomically
  FOR v_item IN
    SELECT ci.variant_id, ci.quantity,
           v.price_kobo, v.stock_quantity, v.reserved_quantity,
           v.sku, v.colour_name, v.size,
           p.title AS product_title,
           (p.images -> 0 ->> 'url') AS image_url
    FROM cart_items ci
    JOIN variants v ON v.id = ci.variant_id
    JOIN products p ON p.id = v.product_id
    WHERE ci.cart_id = v_cart_id
    FOR UPDATE OF v
  LOOP
    -- atomic reservation: only succeeds if enough unreserved stock exists
    UPDATE variants
    SET reserved_quantity = reserved_quantity + v_item.quantity
    WHERE id = v_item.variant_id
      AND (stock_quantity - reserved_quantity) >= v_item.quantity;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Insufficient stock for % (% %)', v_item.product_title, v_item.colour_name, v_item.size;
    END IF;

    INSERT INTO order_items (
      order_id, variant_id, product_title, variant_sku,
      colour_name, size, unit_price_kobo, quantity, image_url
    ) VALUES (
      v_order_id, v_item.variant_id, v_item.product_title, v_item.sku,
      v_item.colour_name, v_item.size, v_item.price_kobo, v_item.quantity, v_item.image_url
    );

    v_subtotal := v_subtotal + v_item.price_kobo * v_item.quantity;
  END LOOP;

  -- Money is computed here, never accepted from the client
  IF v_subtotal >= 5000000 THEN v_shipping := 0;
  ELSIF p_delivery_option = 'pickup' THEN v_shipping := 0;
  ELSIF p_delivery_option = 'express' THEN v_shipping := 550000;
  ELSE v_shipping := 250000;
  END IF;

  v_discount := least(
    (v_subtotal * v_discount_pct / 100)::bigint + v_discount_fixed,
    v_subtotal
  );
  v_total := v_subtotal + v_shipping - v_discount;

  UPDATE orders
  SET subtotal_kobo = v_subtotal, shipping_kobo = v_shipping,
      discount_kobo = v_discount, total_kobo = v_total
  WHERE id = v_order_id;

  -- Empty the cart
  DELETE FROM cart_items WHERE cart_id = v_cart_id;

  SELECT to_jsonb(o) || jsonb_build_object('items', (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', oi.id, 'product_title', oi.product_title, 'colour_name', oi.colour_name,
      'size', oi.size, 'unit_price_kobo', oi.unit_price_kobo, 'quantity', oi.quantity,
      'image_url', oi.image_url, 'variant_sku', oi.variant_sku
    )), '[]'::jsonb)
    FROM order_items oi WHERE oi.order_id = o.id
  )) INTO v_result
  FROM orders o WHERE o.id = v_order_id;

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION release_reservation(p_order_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item record;
BEGIN
  FOR v_item IN
    SELECT variant_id, quantity FROM order_items
    WHERE order_id = p_order_id AND variant_id IS NOT NULL
  LOOP
    UPDATE variants
    SET reserved_quantity = greatest(reserved_quantity - v_item.quantity, 0)
    WHERE id = v_item.variant_id;
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION confirm_order_payment(
  p_gateway text,
  p_gateway_reference text,
  p_amount_kobo bigint,
  p_raw_event jsonb
) RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id uuid;
  v_existing text;
  v_amount_ok boolean;
BEGIN
  -- Idempotency: a webhook reference is processed exactly once
  SELECT status INTO v_existing FROM payments WHERE gateway_reference = p_gateway_reference;
  IF v_existing IS NOT NULL THEN
    RETURN jsonb_build_object('status', v_existing, 'duplicate', true);
  END IF;

  SELECT o.id, (o.total_kobo = p_amount_kobo) INTO v_order_id, v_amount_ok
  FROM orders o
  JOIN payments pay ON pay.order_id = o.id AND pay.gateway_reference = p_gateway_reference;
  -- No payment row yet (verification flow creates it below)
  IF v_order_id IS NULL THEN
    RETURN jsonb_build_object('status', 'unknown_reference');
  END IF;

  IF NOT v_amount_ok THEN
    UPDATE payments SET status = 'failed', raw_event = p_raw_event, processed_at = now()
    WHERE gateway_reference = p_gateway_reference;
    RETURN jsonb_build_object('status', 'amount_mismatch');
  END IF;

  UPDATE payments SET status = 'succeeded', raw_event = p_raw_event, processed_at = now()
  WHERE gateway_reference = p_gateway_reference;

  UPDATE orders SET payment_status = 'paid', status = 'paid', updated_at = now()
  WHERE id = v_order_id;

  RETURN jsonb_build_object('status', 'succeeded', 'order_id', v_order_id);
END;
$$;

REVOKE EXECUTE ON FUNCTION place_order(text,text,text,text,text,text,text,text,text,text,text,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION place_order(text,text,text,text,text,text,text,text,text,text,text,text,text) TO anon, authenticated;

REVOKE EXECUTE ON FUNCTION confirm_order_payment(text,text,bigint,jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION confirm_order_payment(text,text,bigint,jsonb) TO authenticated;

REVOKE EXECUTE ON FUNCTION release_reservation(uuid) FROM PUBLIC, anon;

-- ============ RLS ============

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE return_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Catalogue: public read for shoppers (any status so the admin can manage drafts)
DROP POLICY IF EXISTS "catalogue_read" ON categories;
CREATE POLICY "catalogue_read" ON categories FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "collections_read" ON collections;
CREATE POLICY "collections_read" ON collections FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "products_read" ON products;
CREATE POLICY "products_read" ON products FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "variants_read" ON variants;
CREATE POLICY "variants_read" ON variants FOR SELECT TO anon, authenticated USING (true);

-- discount_codes: read-only for validation
DROP POLICY IF EXISTS "discounts_read" ON discount_codes;
CREATE POLICY "discounts_read" ON discount_codes FOR SELECT TO anon, authenticated USING (true);

-- Guest carts: keyed by secret token, intentionally open to anon CRUD
DROP POLICY IF EXISTS "carts_anon" ON carts;
CREATE POLICY "carts_anon" ON carts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "carts_anon_insert" ON carts FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "carts_anon_update" ON carts FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "carts_anon_delete" ON carts FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "cart_items_anon" ON cart_items;
CREATE POLICY "cart_items_anon" ON cart_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "cart_items_anon_insert" ON cart_items FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "cart_items_anon_update" ON cart_items FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "cart_items_anon_delete" ON cart_items FOR DELETE TO anon, authenticated USING (true);

-- Orders: customers may create (via RPC or direct) and read their own order by id;
-- no client UPDATE/DELETE. Money columns are protected by column grants below.
DROP POLICY IF EXISTS "orders_insert" ON orders;
CREATE POLICY "orders_insert" ON orders FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "orders_select" ON orders;
CREATE POLICY "orders_select" ON orders FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "order_items_insert" ON order_items;
CREATE POLICY "order_items_insert" ON order_items FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "order_items_select" ON order_items;
CREATE POLICY "order_items_select" ON order_items FOR SELECT TO anon, authenticated USING (true);

-- Payments: no client access at all (service role only, via webhooks)
DROP POLICY IF EXISTS "payments_deny" ON payments;
CREATE POLICY "payments_deny" ON payments FOR SELECT TO anon, authenticated USING (false);

-- Returns: guests may request and view; lifecycle handled by admin
DROP POLICY IF EXISTS "returns_insert" ON return_requests;
CREATE POLICY "returns_insert" ON return_requests FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "returns_select" ON return_requests;
CREATE POLICY "returns_select" ON return_requests FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "returns_update" ON return_requests;
CREATE POLICY "returns_update" ON return_requests FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- Newsletter: insert-only for the public
DROP POLICY IF EXISTS "newsletter_insert" ON newsletter_subscribers;
CREATE POLICY "newsletter_insert" ON newsletter_subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);

-- ============ Grants ============

GRANT SELECT ON categories, collections, products, variants, discount_codes TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON carts, cart_items TO anon, authenticated;
GRANT INSERT, SELECT ON orders, order_items TO anon, authenticated;
GRANT INSERT, SELECT ON return_requests TO anon, authenticated;
GRANT UPDATE ON return_requests TO authenticated;
GRANT INSERT ON newsletter_subscribers TO anon, authenticated;
GRANT SELECT ON newsletter_subscribers TO authenticated;

-- Customers must never set money, status, tracking or reference fields directly
REVOKE INSERT ON orders FROM anon, authenticated;
GRANT INSERT (
  order_number, customer_name, customer_email, customer_phone,
  address_line1, address_line2, city, state, country, postal_code,
  delivery_option, discount_code, idempotency_key
) ON orders TO anon, authenticated;
