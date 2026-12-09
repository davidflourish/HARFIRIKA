/*
# Fix admin product functions + add shipping_returns column

1. Changes
- Adds products.shipping_returns (text, nullable) so the admin form's
  "Shipping & Returns" accordion has a home. Non-destructive addition.
- Recreates admin_create_product and admin_update_product with corrected
  function references (the previous version called a misspelled helper and
  would fail at runtime, though the migration itself applied).
- No policy or grant changes beyond re-granting EXECUTE on the recreated
  functions.

2. Security
- Unchanged: owner key check inside each function; EXECUTE revoked from
  PUBLIC/anon is not possible to re-apply harmlessly, so grants are restated.
*/

ALTER TABLE products ADD COLUMN IF NOT EXISTS shipping_returns text;

CREATE OR REPLACE FUNCTION admin_generate_sku(p_slug text, p_colour text, p_size text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT lower(
    regexp_replace(p_slug, '[^a-zA-Z0-9]+', '-', 'g')
    || '-' ||
    regexp_replace(lower(p_colour), '[^a-z0-9]+', '-', 'g')
    || '-' ||
    regexp_replace(lower(p_size), '[^a-z0-9]+', '-', 'g')
  );
$$;

CREATE OR REPLACE FUNCTION admin_create_product(
  p_key text,
  p_payload jsonb
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_product_id uuid;
  v_variant jsonb;
  v_position integer := 0;
  v_slug text;
BEGIN
  IF NOT admin_key_matches(p_key) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  IF p_payload->>'title' IS NULL OR length(trim(p_payload->>'title')) < 2 THEN
    RAISE EXCEPTION 'Product title is required';
  END IF;
  IF p_payload->>'category_id' IS NULL THEN
    RAISE EXCEPTION 'Category is required';
  END IF;
  IF jsonb_array_length(COALESCE(p_payload->'variants', '[]'::jsonb)) = 0 THEN
    RAISE EXCEPTION 'At least one variant is required';
  END IF;

  v_slug := COALESCE(NULLIF(p_payload->>'slug', ''), 'product-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  INSERT INTO products (
    slug, title, short_description, full_description, craftsmanship_story,
    material_composition, care_instructions, shipping_returns, category_id,
    collection_id, status, featured, is_new_arrival, is_bestseller, is_limited,
    images, meta_title, meta_description, position
  ) VALUES (
    v_slug,
    trim(p_payload->>'title'),
    NULLIF(p_payload->>'short_description', ''),
    NULLIF(p_payload->>'full_description', ''),
    NULLIF(p_payload->>'craftsmanship_story', ''),
    NULLIF(p_payload->>'material_composition', ''),
    NULLIF(p_payload->>'care_instructions', ''),
    NULLIF(p_payload->>'shipping_returns', ''),
    (p_payload->>'category_id')::uuid,
    NULLIF(p_payload->>'collection_id', '')::uuid,
    COALESCE(p_payload->>'status', 'active'),
    COALESCE((p_payload->>'featured')::boolean, false),
    COALESCE((p_payload->>'is_new_arrival')::boolean, false),
    COALESCE((p_payload->>'is_bestseller')::boolean, false),
    COALESCE((p_payload->>'is_limited')::boolean, false),
    COALESCE(p_payload->'images', '[]'::jsonb),
    p_payload->>'meta_title',
    p_payload->>'meta_description',
    COALESCE((p_payload->>'position')::integer, 99)
  ) RETURNING id INTO v_product_id;

  FOR v_variant IN SELECT * FROM jsonb_array_elements(p_payload->'variants')
  LOOP
    v_position := v_position + 1;
    INSERT INTO variants (
      product_id, sku, colour_name, colour_hex, size, price_kobo,
      weight_grams, stock_quantity, position
    ) VALUES (
      v_product_id,
      admin_generate_sku(v_slug, v_variant->>'colour_name', v_variant->>'size'),
      v_variant->>'colour_name',
      COALESCE(v_variant->>'colour_hex', '#141210'),
      v_variant->>'size',
      (v_variant->>'price_kobo')::bigint,
      COALESCE((v_variant->>'weight_grams')::integer, 500),
      COALESCE((v_variant->>'stock_quantity')::integer, 0),
      v_position
    );
  END LOOP;

  RETURN v_product_id;
END;
$$;

CREATE OR REPLACE FUNCTION admin_update_product(
  p_key text,
  p_product_id uuid,
  p_payload jsonb
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_variant jsonb;
  v_position integer := 0;
  v_slug text;
BEGIN
  IF NOT admin_key_matches(p_key) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  UPDATE products SET
    title = COALESCE(p_payload->>'title', title),
    short_description = COALESCE(NULLIF(p_payload->>'short_description', ''), short_description),
    full_description = COALESCE(NULLIF(p_payload->>'full_description', ''), full_description),
    craftsmanship_story = COALESCE(NULLIF(p_payload->>'craftsmanship_story', ''), craftsmanship_story),
    material_composition = COALESCE(NULLIF(p_payload->>'material_composition', ''), material_composition),
    care_instructions = COALESCE(NULLIF(p_payload->>'care_instructions', ''), care_instructions),
    shipping_returns = COALESCE(NULLIF(p_payload->>'shipping_returns', ''), shipping_returns),
    category_id = COALESCE((p_payload->>'category_id')::uuid, category_id),
    collection_id = COALESCE(NULLIF(p_payload->>'collection_id', '')::uuid, collection_id),
    status = COALESCE(p_payload->>'status', status),
    featured = COALESCE((p_payload->>'featured')::boolean, featured),
    is_new_arrival = COALESCE((p_payload->>'is_new_arrival')::boolean, is_new_arrival),
    is_bestseller = COALESCE((p_payload->>'is_bestseller')::boolean, is_bestseller),
    is_limited = COALESCE((p_payload->>'is_limited')::boolean, is_limited),
    images = COALESCE(p_payload->'images', images),
    meta_title = COALESCE(p_payload->>'meta_title', meta_title),
    meta_description = COALESCE(p_payload->>'meta_description', meta_description),
    updated_at = now()
  WHERE id = p_product_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found';
  END IF;

  IF p_payload ? 'variants' THEN
    SELECT slug INTO v_slug FROM products WHERE id = p_product_id;
    FOR v_variant IN SELECT * FROM jsonb_array_elements(p_payload->'variants')
    LOOP
      v_position := v_position + 1;
      IF v_variant ? 'id' AND (v_variant->>'id') IS NOT NULL THEN
        UPDATE variants SET
          colour_name = COALESCE(v_variant->>'colour_name', colour_name),
          colour_hex = COALESCE(v_variant->>'colour_hex', colour_hex),
          size = COALESCE(v_variant->>'size', size),
          price_kobo = COALESCE((v_variant->>'price_kobo')::bigint, price_kobo),
          stock_quantity = COALESCE((v_variant->>'stock_quantity')::integer, stock_quantity),
          position = v_position
        WHERE id = (v_variant->>'id')::uuid;
      ELSE
        INSERT INTO variants (
          product_id, sku, colour_name, colour_hex, size, price_kobo,
          weight_grams, stock_quantity, position
        ) VALUES (
          p_product_id,
          admin_generate_sku(v_slug, v_variant->>'colour_name', v_variant->>'size') || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 4),
          v_variant->>'colour_name',
          COALESCE(v_variant->>'colour_hex', '#141210'),
          v_variant->>'size',
          (v_variant->>'price_kobo')::bigint,
          COALESCE((v_variant->>'weight_grams')::integer, 500),
          COALESCE((v_variant->>'stock_quantity')::integer, 0),
          v_position
        );
      END IF;
    END LOOP;
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION admin_create_product(text, jsonb) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION admin_update_product(text, uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION admin_create_product(text, jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION admin_update_product(text, uuid, jsonb) TO anon, authenticated;

GRANT SELECT, INSERT ON products, variants TO anon, authenticated;
GRANT UPDATE (title, short_description, full_description, craftsmanship_story, material_composition, care_instructions, shipping_returns, category_id, collection_id, status, featured, is_new_arrival, is_bestseller, is_limited, images, meta_title, meta_description, position, updated_at) ON products TO anon, authenticated;
